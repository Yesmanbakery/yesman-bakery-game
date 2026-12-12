/** Require one exact browser origin for deployed game Edge Functions. */
export function requireGameCorsOrigin(value) {
  if (typeof value !== "string" || value.length === 0 || value === "*") {
    throw new Error("GAME_CORS_ORIGIN must be configured to one exact origin");
  }
  let parsed;
  try {
    parsed = new URL(value);
  } catch {
    throw new Error("GAME_CORS_ORIGIN must be a valid origin");
  }
  const isLocalHttp = parsed.protocol === "http:" &&
    (parsed.hostname === "localhost" || parsed.hostname === "127.0.0.1");
  if ((!isLocalHttp && parsed.protocol !== "https:") ||
      parsed.origin !== value || parsed.username || parsed.password) {
    throw new Error("GAME_CORS_ORIGIN must be an HTTPS origin (or localhost for development), without a path");
  }
  return value;
}
