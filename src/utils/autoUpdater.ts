import { registerSW } from 'virtual:pwa-register';

export interface AppUpdateState {
  currentBuildId: string;
  latestBuildId: string | null;
  status: 'idle' | 'checking' | 'update_ready' | 'up_to_date' | 'offline';
  lastCheckedAt: string | null;
}

const RELOAD_COOLDOWN_KEY = 'iteach_last_auto_reload_ts';
const JUST_UPDATED_KEY = 'iteach_just_updated_v1';
const CHECK_INTERVAL_MS = 4 * 60 * 1000;
const MIN_CHECK_GAP_MS = 35 * 1000;

let initialized = false;
let lastCheckStartedAt = 0;
let swRegistration: ServiceWorkerRegistration | null = null;
let updateSWFn: ((reloadPage?: boolean) => Promise<void>) | null = null;

let currentState: AppUpdateState = {
  currentBuildId: typeof __APP_BUILD_ID__ !== 'undefined' ? __APP_BUILD_ID__ : 'dev',
  latestBuildId: null,
  status: 'idle',
  lastCheckedAt: null,
};

const listeners = new Set<(state: AppUpdateState) => void>();

function emitState(patch: Partial<AppUpdateState>): void {
  currentState = { ...currentState, ...patch };
  for (const listener of listeners) {
    listener(currentState);
  }
}

export function getAppUpdateState(): AppUpdateState {
  return currentState;
}

export function subscribeToAppUpdate(listener: (state: AppUpdateState) => void): () => void {
  listeners.add(listener);
  listener(currentState);
  return () => {
    listeners.delete(listener);
  };
}

export function consumeJustUpdatedNotice(): boolean {
  try {
    const flag = sessionStorage.getItem(JUST_UPDATED_KEY);
    if (flag === '1') {
      sessionStorage.removeItem(JUST_UPDATED_KEY);
      return true;
    }
  } catch {
    // Ignore storage errors
  }
  return false;
}

function isAppBusy(): boolean {
  if (typeof document === 'undefined') return false;
  return document.body?.dataset?.iteachBusy === '1';
}

function canSafelyAutoReload(): boolean {
  try {
    const lastTs = Number(sessionStorage.getItem(RELOAD_COOLDOWN_KEY) || '0');
    if (Number.isFinite(lastTs) && Date.now() - lastTs < 15_000) {
      return false;
    }
  } catch {
    // Ignore storage errors
  }
  return !isAppBusy();
}

function markReloadTimestamp(notifyUser = true): void {
  try {
    sessionStorage.setItem(RELOAD_COOLDOWN_KEY, String(Date.now()));
    if (notifyUser) {
      sessionStorage.setItem(JUST_UPDATED_KEY, '1');
    }
  } catch {
    // Ignore storage errors
  }
}

export function applyPendingUpdate(): void {
  markReloadTimestamp(true);
  if (updateSWFn && swRegistration?.waiting) {
    void updateSWFn(true).catch(() => {
      window.location.reload();
    });
    window.setTimeout(() => {
      window.location.reload();
    }, 1200);
    return;
  }
  if (swRegistration) {
    void swRegistration
      .update()
      .catch(() => {})
      .finally(() => {
        window.location.reload();
      });
    return;
  }
  window.location.reload();
}

async function fetchRemoteBuildVersion(): Promise<{ buildId: string; builtAt?: string } | null> {
  const stamp = Date.now();
  const candidates = import.meta.env.PROD
    ? [`/version.json?t=${stamp}`, `/api/version?t=${stamp}`]
    : [`/api/version?t=${stamp}`];

  for (const url of candidates) {
    try {
      const res = await fetch(url, {
        cache: 'no-store',
        headers: { Accept: 'application/json' },
      });
      if (!res.ok) continue;
      const contentType = (res.headers.get('content-type') || '').toLowerCase();
      if (!contentType.includes('application/json')) continue;
      const parsed = (await res.json()) as { buildId?: string; builtAt?: string };
      if (parsed && typeof parsed.buildId === 'string' && parsed.buildId.trim()) {
        return { buildId: parsed.buildId.trim(), builtAt: parsed.builtAt };
      }
    } catch {
      // Try next endpoint
    }
  }
  return null;
}

export async function checkForAppUpdate(manual = false): Promise<'update_ready' | 'up_to_date' | 'offline'> {
  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    emitState({ status: 'offline' });
    return 'offline';
  }

  const now = Date.now();
  if (!manual && now - lastCheckStartedAt < MIN_CHECK_GAP_MS) {
    return currentState.status === 'update_ready' ? 'update_ready' : 'up_to_date';
  }
  lastCheckStartedAt = now;
  emitState({ status: 'checking' });

  // Trigger SW update check if registered
  if (swRegistration) {
    try {
      await swRegistration.update();
    } catch {
      // Non-fatal
    }
  }

  const remote = await fetchRemoteBuildVersion();
  const checkedAt = new Date().toISOString();

  if (remote && import.meta.env.PROD && remote.buildId !== currentState.currentBuildId) {
    emitState({
      latestBuildId: remote.buildId,
      status: 'update_ready',
      lastCheckedAt: checkedAt,
    });
    if (canSafelyAutoReload()) {
      applyPendingUpdate();
    }
    return 'update_ready';
  }

  if (currentState.status === 'update_ready') {
    emitState({ lastCheckedAt: checkedAt });
    return 'update_ready';
  }

  emitState({
    latestBuildId: remote?.buildId || currentState.currentBuildId,
    status: 'up_to_date',
    lastCheckedAt: checkedAt,
  });
  return 'up_to_date';
}

export function initAutoUpdater(): void {
  if (initialized || typeof window === 'undefined') return;
  initialized = true;

  if (import.meta.env.PROD) {
    let reloadingFromSw = false;

    updateSWFn = registerSW({
      immediate: true,
      onRegisteredSW(_swUrl, registration) {
        if (registration) {
          swRegistration = registration;
        }
      },
      onNeedRefresh() {
        emitState({ status: 'update_ready' });
        if (canSafelyAutoReload()) {
          applyPendingUpdate();
        }
      },
    });

    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.addEventListener('controllerchange', () => {
        if (reloadingFromSw) return;
        if (!canSafelyAutoReload()) {
          emitState({ status: 'update_ready' });
          return;
        }
        reloadingFromSw = true;
        markReloadTimestamp(true);
        window.location.reload();
      });
    }
  } else if ('serviceWorker' in navigator) {
    // Ensure any stale dev service worker does not cache mismatched Vite dep chunks
    void navigator.serviceWorker.getRegistrations().then((regs) => {
      for (const reg of regs) {
        void reg.unregister();
      }
    });
  }

  // Periodic background checks & focus/online triggers
  const scheduleCheck = () => {
    void checkForAppUpdate(false);
  };

  window.setInterval(scheduleCheck, CHECK_INTERVAL_MS);
  window.addEventListener('online', scheduleCheck);
  window.addEventListener('focus', scheduleCheck);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
      scheduleCheck();
    }
  });
}
