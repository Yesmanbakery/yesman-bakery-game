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

export function createEnqueueProductionHandler({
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

  return async function handleEnqueueProduction(request) {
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

    const recipeCode = body?.recipeCode;
    const recipeVersion = body?.recipeVersion;
    const idempotencyKey = body?.idempotencyKey;

    if (typeof recipeCode !== "string" || !/^[A-Z0-9_]{1,64}$/.test(recipeCode)
      || !Number.isSafeInteger(recipeVersion) || recipeVersion <= 0
      || typeof idempotencyKey !== "string"
      || !/^[A-Za-z0-9._:-]{1,80}$/.test(idempotencyKey)) {
      return response(400, { error: "invalid_production_request" }, corsHeaders);
    }

    try {
      const admin = createAdminClient();
      const session = await resolveSession(admin, match[1]);
      if (!session) {
        return response(401, { error: "player_session_invalid_or_expired" }, corsHeaders);
      }

      const rateLimit = await consumeRateLimit(
        admin, `enqueue:${session.playerId}`, 20, 60,
      );
      if (!rateLimit.allowed) {
        const retryAfter = Math.max(1, Math.ceil((Date.parse(rateLimit.resetAt) - Date.now()) / 1000));
        return response(429, { error: "too_many_requests" }, corsHeaders, { "retry-after": String(retryAfter) });
      }

      const { data, error } = await admin.rpc("enqueue_production", {
        p_player_id: session.playerId,
        p_recipe_code: recipeCode,
        p_recipe_version: recipeVersion,
        p_idempotency_key: idempotencyKey,
      });

      if (error) {
        if (error.code === "22023") {
          return response(400, { error: "invalid_production_request" }, corsHeaders);
        }
        if (error.code === "23514" || error.code === "P0002") {
          return response(409, { error: "production_not_available" }, corsHeaders);
        }
        return response(500, { error: "production_unavailable" }, corsHeaders);
      }

      const job = Array.isArray(data) ? data[0] : null;
      if (!job) return response(500, { error: "production_unavailable" }, corsHeaders);

      return response(200, {
        job: {
          id: job.job_id,
          status: job.job_status,
          queuePosition: job.queue_position,
          readyAt: job.ready_at,
        },
        wallet: { coins: job.coins_after },
        inventory: { flourGrams: job.flour_after },
      }, corsHeaders);
    } catch {
      return response(500, { error: "production_unavailable" }, corsHeaders);
    }
  };
}
