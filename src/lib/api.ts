import { getTelegramInitData } from "./telegram";

type SessionResponse = {
  player: {
    id: string;
    telegramUserId: string;
    username: string | null;
    displayName: string | null;
  };
  wallet: { coins: number };
  session: { accessToken: string; expiresAt: string };
};

export type BakeryState = {
  player: { username: string | null; displayName: string | null };
  progress: { level: number; totalXp: number; xpIntoLevel: number; xpForNextLevel: number };
  wallet: { coins: number };
  inventory: {
    flourGrams: number;
    breadUnits: number;
    items: Record<string, { quantity: number; unit: string }>;
  };
  production: { jobs: Array<Record<string, unknown>> };
  orders: Array<{
    id: string;
    productCode: string;
    quantity: number;
    rewardCoins: number;
    createdAt: string;
  }>;
  serverTime: string;
};

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.replace(/\/$/, "");
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

// Session token deliberately lives only in this module's memory.
// It is never written to localStorage, sessionStorage, or URL parameters.
let accessToken: string | null = null;

class ApiRequestError extends Error {
  constructor(message: string, readonly status: number) {
    super(message);
    this.name = "ApiRequestError";
  }
}

function requireConfiguration(): { url: string; anonKey: string } {
  if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error("game_server_not_configured");
  }
  return { url: supabaseUrl, anonKey: supabaseAnonKey };
}

async function request<T>(
  functionName: string,
  options: { method?: "GET" | "POST"; body?: unknown; authenticated?: boolean } = {},
): Promise<T> {
  const { url, anonKey } = requireConfiguration();
  const headers: Record<string, string> = {
    apikey: anonKey,
    "content-type": "application/json",
  };
  if (options.authenticated) {
    if (!accessToken) throw new Error("player_session_required");
    headers.authorization = `Bearer ${accessToken}`;
  }

  const response = await fetch(`${url}/functions/v1/${functionName}`, {
    method: options.method ?? "POST",
    headers,
    body: options.body === undefined ? undefined : JSON.stringify(options.body),
    cache: "no-store",
  });

  const payload: unknown = response.status === 204
    ? null
    : await response.json().catch(() => null);
  if (!response.ok) {
    const code = payload && typeof payload === "object" && "error" in payload
      ? String((payload as { error: unknown }).error)
      : "game_server_request_failed";
    throw new ApiRequestError(code, response.status);
  }
  return payload as T;
}

function createIdempotencyKey(prefix: string): string {
  if (!globalThis.crypto?.getRandomValues) {
    throw new Error("secure_random_unavailable");
  }
  const bytes = new Uint8Array(16);
  globalThis.crypto.getRandomValues(bytes);
  const random = Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
  return `${prefix}:${random}`;
}

const pendingIdempotencyKeys = new Map<string, string>();

async function idempotentPost<T>(
  scope: string,
  prefix: string,
  functionName: string,
  bodyForKey: (key: string) => unknown,
): Promise<T> {
  const key = pendingIdempotencyKeys.get(scope) ?? createIdempotencyKey(prefix);
  pendingIdempotencyKeys.set(scope, key);
  try {
    const result = await request<T>(functionName, {
      method: "POST",
      authenticated: true,
      body: bodyForKey(key),
    });
    pendingIdempotencyKeys.delete(scope);
    return result;
  } catch (error) {
    // Keep the same key after network failures and server errors: the request
    // may have committed even if its response was lost. A definitive 4xx
    // rejection did not complete the operation, so allow a fresh attempt.
    if (error instanceof ApiRequestError && error.status >= 400 && error.status < 500) {
      pendingIdempotencyKeys.delete(scope);
    }
    throw error;
  }
}

export async function createPlayerSession(): Promise<SessionResponse> {
  const initData = getTelegramInitData();
  if (!initData) throw new Error("telegram_launch_required");

  const result = await request<SessionResponse>("player-session", {
    method: "POST",
    body: { initData },
  });
  if (!result.session?.accessToken) throw new Error("player_session_invalid_response");
  accessToken = result.session.accessToken;
  return result;
}

export function getBakeryState(): Promise<BakeryState> {
  return request<BakeryState>("get-bakery-state", {
    method: "GET",
    authenticated: true,
  });
}

export function buyFlour(kilograms: number): Promise<unknown> {
  return idempotentPost(
    `buy-flour:${kilograms}`,
    "flour",
    "buy-flour",
    (idempotencyKey) => ({ kilograms, idempotencyKey }),
  );
}

export function enqueueProduction(): Promise<unknown> {
  return idempotentPost(
    "enqueue-production:BREAD_HOUSE:1",
    "production",
    "enqueue-production",
    (idempotencyKey) => ({
      recipeCode: "BREAD_HOUSE",
      recipeVersion: 1,
      idempotencyKey,
    }),
  );
}

export function fulfillCustomerOrder(orderId: string, productionJobId: string): Promise<unknown> {
  return idempotentPost(
    `fulfill-order:${orderId}:${productionJobId}`,
    "order",
    "fulfill-order",
    (idempotencyKey) => ({ orderId, productionJobId, idempotencyKey }),
  );
}

export function updatePlayerProfile(displayName: string): Promise<unknown> {
  return request("update-player-profile", {
    method: "POST",
    authenticated: true,
    body: { displayName },
  });
}

export async function logoutPlayer(): Promise<void> {
  if (!accessToken) return;
  try {
    await request<null>("logout-player", {
      method: "POST",
      authenticated: true,
    });
  } finally {
    accessToken = null;
  }
}

/** Clears the in-memory credential after an authentication failure. */
export function clearPlayerSession(): void {
  accessToken = null;
}


export type MarketplaceListing = {
  id: string;
  itemCode: string;
  quantity: number;
  unit: string;
  priceCoins: number;
  createdAt: string;
  sellerName: string;
  isMine: boolean;
};

type MarketplaceListResponse = { listings: MarketplaceListing[] };

export function getMarketplaceListings(): Promise<MarketplaceListResponse> {
  return request<MarketplaceListResponse>("marketplace", {
    method: "GET",
    authenticated: true,
  });
}

export function publishMarketplaceListing(quantity: number, priceCoins: number): Promise<unknown> {
  return idempotentPost(
    `marketplace-publish:BREAD_HOUSE:${quantity}:${priceCoins}`,
    "marketplace-publish",
    "marketplace",
    (idempotencyKey) => ({
      action: "publish",
      itemCode: "BREAD_HOUSE",
      quantity,
      priceCoins,
      idempotencyKey,
    }),
  );
}

export function cancelMarketplaceListing(listingId: string): Promise<unknown> {
  return idempotentPost(
    `marketplace-cancel:${listingId}`,
    "marketplace-cancel",
    "marketplace",
    (idempotencyKey) => ({ action: "cancel", listingId, idempotencyKey }),
  );
}

export function buyMarketplaceListing(listingId: string): Promise<unknown> {
  return idempotentPost(
    `marketplace-buy:${listingId}`,
    "marketplace-buy",
    "marketplace",
    (idempotencyKey) => ({ action: "buy", listingId, idempotencyKey }),
  );
}
