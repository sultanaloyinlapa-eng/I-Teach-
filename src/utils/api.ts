export async function postJson<T>(
  url: string,
  body: unknown,
  options?: { headers?: Record<string, string>; timeoutMs?: number },
): Promise<T> {
  const timeoutMs = options?.timeoutMs ?? 45_000;
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        ...(options?.headers ?? {}),
      },
      body: JSON.stringify(body),
      signal: controller.signal,
    });

    const rawText = await res.text();
    let parsed: (T & { error?: string }) | null = null;
    if (rawText) {
      try {
        parsed = JSON.parse(rawText) as T & { error?: string };
      } catch {
        parsed = null;
      }
    }

    if (!res.ok) {
      const serverMsg = parsed && typeof parsed.error === 'string' ? parsed.error : '';
      if (serverMsg) {
        throw new Error(serverMsg);
      }
      if (res.status === 413) {
        throw new Error('Image or message is too large. Please upload a smaller, clearer photo.');
      }
      if (res.status === 504 || res.status === 502 || res.status === 503) {
        throw new Error('The AI service took too long to respond on this connection. Please tap Try Again.');
      }
      throw new Error(`Request failed (${res.status}). Please try again.`);
    }

    if (!parsed) {
      throw new Error('The server returned an unreadable response. Please tap Try Again.');
    }

    return parsed;
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw new Error('Request timed out on slow connection. Please try again.');
    }
    if (err instanceof TypeError) {
      throw new Error('Network error reaching I-Teach server. Check your internet and try again.');
    }
    throw err;
  } finally {
    window.clearTimeout(timer);
  }
}

export interface PostSseHandlers<TJsonFallback = Record<string, unknown>> {
  onEvent: (event: string, data: Record<string, unknown>) => void;
  onJsonFallback?: (json: TJsonFallback) => void;
}

export async function postSse<TJsonFallback = Record<string, unknown>>(
  url: string,
  body: unknown,
  handlers: PostSseHandlers<TJsonFallback>,
  options?: { headers?: Record<string, string>; inactivityTimeoutMs?: number; signal?: AbortSignal },
): Promise<void> {
  const inactivityTimeoutMs = options?.inactivityTimeoutMs ?? 35_000;
  const controller = new AbortController();

  const onExternalAbort = () => controller.abort();
  if (options?.signal) {
    if (options.signal.aborted) {
      controller.abort();
    } else {
      options.signal.addEventListener('abort', onExternalAbort);
    }
  }

  let timer: number | null = null;
  const resetWatchdog = () => {
    if (timer !== null) window.clearTimeout(timer);
    timer = window.setTimeout(() => controller.abort(), inactivityTimeoutMs);
  };
  resetWatchdog();

  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'text/event-stream, application/json',
        ...(options?.headers ?? {}),
      },
      body: JSON.stringify(body),
      signal: controller.signal,
    });

    resetWatchdog();
    const contentType = (res.headers.get('content-type') || '').toLowerCase();

    if (!res.ok) {
      const raw = await res.text();
      let serverMsg = '';
      if (raw) {
        try {
          const parsed = JSON.parse(raw) as { error?: string };
          if (typeof parsed.error === 'string') serverMsg = parsed.error;
        } catch {
          serverMsg = '';
        }
      }
      if (serverMsg) throw new Error(serverMsg);
      if (res.status === 413) {
        throw new Error('Photo is too large. Please upload a smaller, clearer image.');
      }
      if (res.status === 502 || res.status === 503 || res.status === 504) {
        throw new Error('The AI service took too long to respond. Please tap Try Again.');
      }
      throw new Error(`Request failed (${res.status}). Please try again.`);
    }

    if (contentType.includes('application/json')) {
      const raw = await res.text();
      if (!raw) throw new Error('The server returned an empty JSON response. Please try again.');
      const parsed = JSON.parse(raw) as TJsonFallback & { error?: string };
      if (typeof parsed.error === 'string' && parsed.error) {
        throw new Error(parsed.error);
      }
      if (handlers.onJsonFallback) {
        handlers.onJsonFallback(parsed);
        return;
      }
      handlers.onEvent('json', parsed as unknown as Record<string, unknown>);
      return;
    }

    if (!res.body) {
      throw new Error('Streaming response unavailable. Please try again.');
    }

    const reader = res.body.getReader();
    const decoder = new TextDecoder('utf-8');
    let buffer = '';

    const processFrame = (frame: string) => {
      const lines = frame.split(/\r?\n/);
      let eventName = 'message';
      const dataLines: string[] = [];

      for (const line of lines) {
        if (!line || line.startsWith(':')) continue;
        if (line.startsWith('event:')) {
          eventName = line.slice(6).trim() || 'message';
        } else if (line.startsWith('data:')) {
          dataLines.push(line.slice(5).trimStart());
        }
      }

      if (dataLines.length === 0) return;
      const joined = dataLines.join('\n');
      let parsed: Record<string, unknown>;
      try {
        parsed = JSON.parse(joined) as Record<string, unknown>;
      } catch {
        parsed = { raw: joined };
      }

      if (eventName === 'error') {
        const msg = typeof parsed.error === 'string' && parsed.error ? parsed.error : 'AI request failed. Please try again.';
        throw new Error(msg);
      }

      handlers.onEvent(eventName, parsed);
    };

    while (true) {
      const { value, done } = await reader.read();
      resetWatchdog();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });

      let boundaryIdx = buffer.search(/\r?\n\r?\n/);
      while (boundaryIdx !== -1) {
        const frame = buffer.slice(0, boundaryIdx);
        const sepMatch = buffer.slice(boundaryIdx).match(/^\r?\n\r?\n/);
        buffer = buffer.slice(boundaryIdx + (sepMatch ? sepMatch[0].length : 2));
        if (frame.trim()) {
          processFrame(frame);
        }
        boundaryIdx = buffer.search(/\r?\n\r?\n/);
      }
    }

    buffer += decoder.decode();
    if (buffer.trim()) {
      processFrame(buffer);
    }
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      if (options?.signal?.aborted) {
        throw err;
      }
      throw new Error('Connection timed out waiting for AI response. Please tap Try Again.');
    }
    if (err instanceof TypeError) {
      throw new Error('Network error reaching I-Teach server. Check your internet and try again.');
    }
    throw err;
  } finally {
    if (timer !== null) window.clearTimeout(timer);
    if (options?.signal) {
      options.signal.removeEventListener('abort', onExternalAbort);
    }
  }
}
