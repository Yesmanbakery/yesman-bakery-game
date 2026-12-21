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

export function createFulfillOrderHandler({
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

  return async function handleFulfillOrder(request) {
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

    const { orderId, productionJobId, idempotencyKey } = body ?? {};
    const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
    if (typeof orderId !== "string" || !uuidPattern.test(orderId)
      || typeof productionJobId !== "string" || !uuidPattern.test(productionJobId)
      || typeof idempotencyKey !== "string"
      || !/^[A-Za-z0-9._:-]{1,80}$/.test(idempotencyKey)) {
      return reply(400, { error: "invalid_fulfillment_request" }, corsHeaders);
    }

    try {
      const admin = createAdminClient();
      const session = await resolveSession(admin, match[1]);
      if (!session) {
        return reply(401, { error: "player_session_invalid_or_expired" }, corsHeaders);
      }

      const rateLimit = await consumeRateLimit(
        admin, `fulfill:${session.playerId}`, 20, 60,
      );
      if (!rateLimit.allowed) {
        const retryAfter = Math.max(1, Math.ceil((Date.parse(rateLimit.resetAt) - Date.now()) / 1000));
        return reply(429, { error: "too_many_requests" }, corsHeaders, { "retry-after": String(retryAfter) });
      }

      const { data, error } = await admin.rpc("fulfill_customer_order", {
        p_player_id: session.playerId,
        p_order_id: orderId,
        p_production_job_id: productionJobId,
        p_idempotency_key: idempotencyKey,
      });

      if (error) {
        if (error.code === "22023") {
          return reply(400, { error: "invalid_fulfillment_request" }, corsHeaders);
        }
        if (error.code === "P0002") {
          return reply(404, { error: "customer_order_not_found" }, corsHeaders);
        }
        if (error.code === "23505" || error.code === "23514") {
          return reply(409, { error: "order_not_fulfillable" }, corsHeaders);
        }
        return reply(500, { error: "order_fulfillment_unavailable" }, corsHeaders);
      }

      const result = Array.isArray(data) ? data[0] : null;
      if (!result) return reply(500, { error: "order_fulfillment_unavailable" }, corsHeaders);

      return reply(200, {
        order: { id: result.order_id, status: "fulfilled" },
        wallet: { coins: result.balance_after },
        inventory: {
          productCode: result.product_code,
          quantity: result.quantity_after,
          breadUnits: result.bread_after,
        },
      }, corsHeaders);
    } catch {
      return reply(500, { error: "order_fulfillment_unavailable" }, corsHeaders);
    }
  };
}
