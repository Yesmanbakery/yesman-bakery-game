import { isAllowedRequestOrigin } from "../_shared/request-origin.js";
import { resolvePlayerSession } from "../_shared/player-session.js";
import { consumeRateLimit } from "../_shared/rate-limit.js";
import { readJsonBody } from "../_shared/request-body.js";

const JSON_HEADERS = {
  "content-type": "application/json; charset=utf-8",
  "cache-control": "no-store",
};

function reply(status, body, corsHeaders, extraHeaders = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...JSON_HEADERS, ...corsHeaders, ...extraHeaders },
  });
}

export function createBuyFlourHandler({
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

  return async function handleBuyFlour(request) {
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

    const parsedBody = await readJsonBody(request);
    if (!parsedBody.ok) {
      return reply(parsedBody.status, { error: parsedBody.error }, corsHeaders);
    }
    const body = parsedBody.value;

    const kilograms = body?.kilograms;
    const idempotencyKey = body?.idempotencyKey;
    if (!Number.isSafeInteger(kilograms) || kilograms < 1 || kilograms > 10
      || typeof idempotencyKey !== "string"
      || !/^[A-Za-z0-9._:-]{1,80}$/.test(idempotencyKey)) {
      return reply(400, { error: "invalid_flour_purchase" }, corsHeaders);
    }

    try {
      const admin = createAdminClient();
      const session = await resolveSession(admin, match[1]);
      if (!session) {
        return reply(401, { error: "player_session_invalid_or_expired" }, corsHeaders);
      }

      const rateLimit = await consumeRateLimit(
        admin, `buy:${session.playerId}`, 10, 60,
      );
      if (!rateLimit.allowed) {
        const retryAfter = Math.max(1, Math.ceil((Date.parse(rateLimit.resetAt) - Date.now()) / 1000));
        return reply(429, { error: "too_many_requests" }, corsHeaders, { "retry-after": String(retryAfter) });
      }

      const { data, error } = await admin.rpc("purchase_flour", {
        p_player_id: session.playerId,
        p_kilograms: kilograms,
        p_idempotency_key: idempotencyKey,
      });

      if (error) {
        if (error.code === "22023") {
          return reply(400, { error: "invalid_flour_purchase" }, corsHeaders);
        }
        if (error.code === "P0002") {
          return reply(404, { error: "player_economy_not_initialized" }, corsHeaders);
        }
        if (error.code === "23514") {
          return reply(409, { error: "flour_purchase_not_available" }, corsHeaders);
        }
        return reply(500, { error: "flour_purchase_unavailable" }, corsHeaders);
      }

      const purchase = Array.isArray(data) ? data[0] : null;
      if (!purchase) return reply(500, { error: "flour_purchase_unavailable" }, corsHeaders);

      return reply(200, {
        purchase: {
          kilograms: purchase.kilograms,
          costCoins: purchase.cost_coins,
        },
        wallet: { coins: purchase.balance_after },
        inventory: { flourGrams: purchase.flour_after },
      }, corsHeaders);
    } catch {
      return reply(500, { error: "flour_purchase_unavailable" }, corsHeaders);
    }
  };
}
