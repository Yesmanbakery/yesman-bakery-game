import { isAllowedRequestOrigin } from "../_shared/request-origin.js";
import { hashPlayerSessionToken } from "../_shared/player-session.js";

const HEADERS = {
  "content-type": "application/json; charset=utf-8",
  "cache-control": "no-store",
};

function reply(status, body, corsHeaders) {
  return new Response(body === null ? null : JSON.stringify(body), {
    status,
    headers: { ...HEADERS, ...corsHeaders },
  });
}

export function createLogoutPlayerHandler({ createAdminClient, now = () => new Date(), corsOrigin = "*" }) {
  const corsHeaders = {
    "access-control-allow-origin": corsOrigin,
    "access-control-allow-methods": "POST, OPTIONS",
    "access-control-allow-headers": "authorization, x-client-info, apikey, content-type",
    "vary": "Origin",
  };

  return async function handleLogoutPlayer(request) {
    if (!isAllowedRequestOrigin(request, corsOrigin)) {
      return reply(403, { error: "origin_not_allowed" }, corsHeaders);
    }
    if (request.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
    if (request.method !== "POST") {
      return reply(405, { error: "method_not_allowed" }, corsHeaders);
    }

    const authorization = request.headers.get("authorization") ?? "";
    const match = authorization.match(/^Bearer ([a-f0-9]{64})$/);
    if (!match) return reply(401, { error: "player_session_required" }, corsHeaders);

    try {
      const tokenHash = await hashPlayerSessionToken(match[1]);
      const admin = createAdminClient();
      const { error } = await admin
        .from("player_sessions")
        .update({ revoked_at: now().toISOString() })
        .eq("token_hash", tokenHash)
        .is("revoked_at", null);

      if (error) return reply(500, { error: "logout_unavailable" }, corsHeaders);
      // Deliberately idempotent: unknown, expired, or already-revoked tokens
      // receive the same response and cannot be used to enumerate sessions.
      return reply(204, null, corsHeaders);
    } catch {
      return reply(500, { error: "logout_unavailable" }, corsHeaders);
    }
  };
}
