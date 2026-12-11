const encoder = new TextEncoder();

async function sha256Hex(value) {
  const digest = await crypto.subtle.digest("SHA-256", encoder.encode(value));
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

/** Consume one fixed-window request bucket using a server-generated scope hash. */
export async function consumeRateLimit(admin, scope, limit, windowSeconds) {
  if (typeof scope !== "string" || scope.length < 1 || scope.length > 256) {
    throw new Error("Invalid rate limit scope");
  }
  const scopeHash = await sha256Hex(scope);
  const { data, error } = await admin.rpc("consume_rate_limit", {
    p_scope_hash: scopeHash,
    p_limit: limit,
    p_window_seconds: windowSeconds,
  });
  if (error) throw new Error("Rate limit service unavailable");
  const result = Array.isArray(data) ? data[0] : data;
  if (!result || typeof result.allowed !== "boolean") {
    throw new Error("Rate limit service returned an invalid result");
  }
  return {
    allowed: result.allowed,
    remaining: result.remaining,
    resetAt: result.reset_at,
  };
}
