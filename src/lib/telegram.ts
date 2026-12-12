export type TelegramWebAppUser = {
  id: number;
  username?: string;
  first_name?: string;
  last_name?: string;
};

type TelegramWebApp = {
  initData: string;
  initDataUnsafe?: { user?: TelegramWebAppUser };
  ready: () => void;
  expand: () => void;
  version?: string;
  platform?: string;
};

declare global {
  interface Window {
    Telegram?: { WebApp?: TelegramWebApp };
  }
}

/**
 * Initializes the Telegram WebApp shell when opened inside Telegram.
 * This is a UI convenience only; initData must still be verified by our server.
 */
export function initializeTelegramApp(): void {
  const webApp = window.Telegram?.WebApp;
  if (!webApp) return;

  try {
    webApp.ready();
    webApp.expand();
  } catch {
    // Older Telegram clients may not support every optional UI method.
  }
}

/** Returns the raw signed initData string. Never use initDataUnsafe for auth. */
export function getTelegramInitData(): string | null {
  const value = window.Telegram?.WebApp?.initData;
  return typeof value === "string" && value.length > 0 ? value : null;
}

export function isTelegramMiniApp(): boolean {
  return getTelegramInitData() !== null;
}
