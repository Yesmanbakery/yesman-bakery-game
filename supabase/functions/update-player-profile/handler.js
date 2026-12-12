import { isAllowedRequestOrigin } from "../_shared/request-origin.js";
import { resolvePlayerSession } from "../_shared/player-session.js";
import { consumeRateLimit } from "../_shared/rate-limit.js";
import { readJsonBody } from "../_shared/request-body.js";

const jsonHeaders = {
  "content-type": "application/json; charset=utf-8",
  "cache-control": "no-store",
};

function response(status, body, corsHeaders, extraHeaders = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...jsonHeaders, ...corsHeaders, ...extraHeaders },
  });
}

export function normalizeDisplayName(value) {
  if (typeof value !== "string" || value.length > 128) return null;
  const name = value.normalize("NFC").trim().replace(/\s+/gu, " ");
  const length = [...name].length;
  if (length < 2 || length > 32) return null;
  if (!/^[\p{L}\p{M}\p{N} _.'-]+$/u.test(name)) return null;
  if (!/[\p{L}\p{N}]/u.test(name)) return null;
  return name;
}

export function createUpdatePlayerProfileHandler({
  createAdminClient,
  resolveSession = resolvePlayerSession,
  corsOrigin = "*",
}) {
  const corsHeaders = {
    "access-control-allow-origin": corsOrigin,
    "access-control-allow-methods": "POST, OPTIONS",
    "access-control-allow-headers": "authorization, x-client-info, apikey, content-type",
    "vary": "Origin",
  };

  return async function handleUpdatePlayerProfile(request) {
    if (!isAllowedRequestOrigin(request, corsOrigin)) {
      return response(403, { error: "origin_not_allowed" }, corsHeaders);
    }
    if (request.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
    if (request.method !== "POST") {
      return response(405, { error: "method_not_allowed" }, corsHeaders);
    }

    const authorization = request.headers.get("authorization") ?? "";
    const match = authorization.match(/^Bearer ([a-f0-9]{64})$/);
    if (!match) return response(401, { error: "player_session_required" }, corsHeaders);

    const parsedBody = await readJsonBody(request);
    if (!parsedBody.ok) {
      return response(parsedBody.status, { error: parsedBody.error }, corsHeaders);
    }
    const body = parsedBody.value;

    const displayName = normalizeDisplayName(body?.displayName);
    if (!displayName) {
      return response(400, { error: "invalid_display_name" }, corsHeaders);
    }

    try {
      const admin = createAdminClient();
      const session = await resolveSession(admin, match[1]);
      if (!session) return response(401, { error: "player_session_invalid_or_expired" }, corsHeaders);

      const rateLimit = await consumeRateLimit(
        admin, `profile:${session.playerId}`, 5, 3600,
      );
      if (!rateLimit.allowed) {
        const retryAfter = Math.max(1, Math.ceil((Date.parse(rateLimit.resetAt) - Date.now()) / 1000));
        return response(429, { error: "too_many_requests" }, corsHeaders, { "retry-after": String(retryAfter) });
      }

      const { data: player, error } = await admin
        .from("players")
        .update({
          display_name: displayName,
          updated_at: new Date().toISOString(),
        })
        .eq("id", session.playerId)
        .eq("status", "active")
        .select("id, display_name, telegram_username")
        .single();

      if (error || !player) {
        return response(500, { error: "player_profile_update_failed" }, corsHeaders);
      }

      return response(200, {
        player: {
          id: player.id,
          displayName: player.display_name,
          username: player.telegram_username,
        },
      }, corsHeaders);
    } catch {
      return response(500, { error: "player_profile_update_failed" }, corsHeaders);
    }
  };
}
