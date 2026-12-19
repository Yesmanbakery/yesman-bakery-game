import React, { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import ReactDOM from 'react-dom/client';
import GameErrorBoundary from './GameErrorBoundary';
import LoadingScreen from './LoadingScreen';
import { initializeTelegramApp, isTelegramMiniApp } from './lib/telegram';
import './styles.css';

// Load only the active experience; keep the browser preview separate from Telegram.
const App = lazy(() => import('./App'));
const TelegramGame = lazy(() => import('./TelegramGame'));
const Root = isTelegramMiniApp() ? TelegramGame : App;

function ReadyExperience({ onReady }: { onReady: () => void }) {
  useEffect(() => {
    onReady();
  }, [onReady]);
  return <Root />;
}

function BootExperience() {
  const [appReady, setAppReady] = useState(false);
  const [minimumElapsed, setMinimumElapsed] = useState(false);
  const [finishing, setFinishing] = useState(false);
  const [showLoading, setShowLoading] = useState(true);
  const markReady = useCallback(() => setAppReady(true), []);

  // Keep the cover on screen long enough for its progress bar and 3D scene to be seen.
  useEffect(() => {
    const timer = window.setTimeout(() => setMinimumElapsed(true), 4500);
    return () => window.clearTimeout(timer);
  }, []);

  // Only finish after both the game and the minimum cover time are ready.
  useEffect(() => {
    if (!appReady || !minimumElapsed) return;
    setFinishing(true);
    const timer = window.setTimeout(() => setShowLoading(false), 500);
    return () => window.clearTimeout(timer);
  }, [appReady, minimumElapsed]);

  return (
    <>
      <Suspense fallback={null}>
        <ReadyExperience onReady={markReady} />
      </Suspense>
      {showLoading && <LoadingScreen complete={finishing} />}
    </>
  );
}

initializeTelegramApp();

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <GameErrorBoundary>
      <BootExperience />
    </GameErrorBoundary>
  </React.StrictMode>
);
