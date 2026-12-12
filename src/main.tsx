import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import TelegramGame from './TelegramGame';
import GameErrorBoundary from './GameErrorBoundary';
import { initializeTelegramApp, isTelegramMiniApp } from './lib/telegram';
import './styles.css';

initializeTelegramApp();

// Keep the browser preview separate from the authenticated Telegram game.
const Root = isTelegramMiniApp() ? TelegramGame : App;

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <GameErrorBoundary><Root /></GameErrorBoundary>
  </React.StrictMode>
);
