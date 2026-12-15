import React, { lazy, Suspense } from 'react';
import ReactDOM from 'react-dom/client';
import GameErrorBoundary from './GameErrorBoundary';
import { initializeTelegramApp, isTelegramMiniApp } from './lib/telegram';
import './styles.css';

// Load only the active experience; keep the browser preview separate from Telegram.
const App = lazy(() => import('./App'));
const TelegramGame = lazy(() => import('./TelegramGame'));

initializeTelegramApp();
const Root = isTelegramMiniApp() ? TelegramGame : App;

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <GameErrorBoundary>
      <Suspense fallback={<main className="app-loading" aria-live="polite">Preparando YESMAN BAKERY…</main>}>
        <Root />
      </Suspense>
    </GameErrorBoundary>
  </React.StrictMode>
);
