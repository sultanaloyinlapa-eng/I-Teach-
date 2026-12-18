import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import './index.css';
import App from './App.tsx';
import { ErrorBoundary } from './components/ErrorBoundary.tsx';

if (import.meta.env.PROD) {
  registerSW({ immediate: true });
  if ('serviceWorker' in navigator) {
    let reloading = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (reloading) return;
      try {
        if (sessionStorage.getItem('iteach_sw_reloaded_v3')) return;
        sessionStorage.setItem('iteach_sw_reloaded_v3', '1');
      } catch {
        // Ignore sessionStorage failures
      }
      reloading = true;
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

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </StrictMode>,
);
