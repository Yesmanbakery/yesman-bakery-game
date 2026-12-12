const encoder = new TextEncoder();

function toHex(bytes) {
  return Array.from(new Uint8Array(bytes), (value) => value.toString(16).padStart(2, "0")).join("");
}

export async function hashPlayerSessionToken(token) {
  if (typeof token !== "string" || !/^[a-f0-9]{64}$/.test(token)) {
    throw new Error("Invalid player session token");
  }
  return toHex(await crypto.subtle.digest("SHA-256", encoder.encode(token)));
}

export async function createOpaquePlayerSessionToken() {
  const bytes = new Uint8Array(32);
  crypto.getRandomValues(bytes);
  const token = toHex(bytes);
  return { token, tokenHash: await hashPlayerSessionToken(token) };
}

/**
 * Resolve an opaque bearer token to a player UUID.
 * Only a trusted server function may call this with its service-role client.
 */
export async function resolvePlayerSession(admin, token, now = new Date()) {
  const tokenHash = await hashPlayerSessionToken(token);
  const { data, error } = await admin
    .from("player_sessions")
    .select("player_id, expires_at, players!inner(status)")
    .eq("token_hash", tokenHash)
    .is("revoked_at", null)
    .gt("expires_at", now.toISOString())
    .eq("players.status", "active")
    .maybeSingle();

  if (error) throw new Error("Unable to resolve player session");
  return data ? { playerId: data.player_id, expiresAt: data.expires_at } : null;
}
