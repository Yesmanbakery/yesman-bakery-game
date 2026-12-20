import { isAllowedRequestOrigin } from "../_shared/request-origin.js";
import { createOpaquePlayerSessionToken } from "../_shared/player-session.js";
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

export function createPlayerSessionHandler({
  validateInitData,
  createAdminClient,
  getBotToken,
  corsOrigin = "*",
}) {
  const corsHeaders = {
    "access-control-allow-origin": corsOrigin,
    "access-control-allow-methods": "POST, OPTIONS",
    "access-control-allow-headers": "authorization, x-client-info, apikey, content-type",
    "vary": "Origin",
  };

  return async function handlePlayerSession(request) {
    if (!isAllowedRequestOrigin(request, corsOrigin)) {
      return response(403, { error: "origin_not_allowed" }, corsHeaders);
    }
    if (request.method === "OPTIONS") {
      return new Response("ok", { headers: corsHeaders });
    }
    if (request.method !== "POST") {
      return response(405, { error: "method_not_allowed" }, corsHeaders);
    }

    const contentType = request.headers.get("content-type") ?? "";
    if (!/^application\\/json(?:\\s*;|$)/i.test(contentType)) {
      return response(415, { error: "unsupported_media_type" }, corsHeaders);
    }

    const parsedBody = await readJsonBody(request, 20_000);
    if (!parsedBody.ok) {
      return response(parsedBody.status, { error: parsedBody.error }, corsHeaders);
    }
    const body = parsedBody.value;

    if (!body || typeof body.initData !== "string" || body.initData.length === 0) {
      return response(400, { error: "telegram_init_data_required" }, corsHeaders);
    }
    if (body.initData.length > 16_384) {
      return response(413, { error: "request_too_large" }, corsHeaders);
    }

    let telegramUser;
    try {
      telegramUser = await validateInitData(body.initData, getBotToken());
    } catch {
      return response(401, { error: "telegram_authentication_failed" }, corsHeaders);
    }

    try {
      const admin = createAdminClient();
      const loginLimit = await consumeRateLimit(
        admin, `player-session:${telegramUser.telegramUserId}`, 5, 600,
      );
      if (!loginLimit.allowed) {
        const retryAfter = Math.max(1, Math.ceil((Date.parse(loginLimit.resetAt) - Date.now()) / 1000));
        return response(429, { error: "too_many_session_requests" }, corsHeaders, { "retry-after": String(retryAfter) });
      }
      const { data: player, error: playerError } = await admin
        .from("players")
        .upsert({
          telegram_user_id: telegramUser.telegramUserId,
          telegram_username: telegramUser.username,
          updated_at: new Date().toISOString(),
        }, { onConflict: "telegram_user_id" })
        .select("id, status, display_name")
        .single();

      if (playerError || !player) {
        return response(500, { error: "player_profile_unavailable" }, corsHeaders);
      }
      if (player.status !== "active") {
        return response(403, { error: "player_access_blocked" }, corsHeaders);
      }

      const { error: walletError } = await admin.rpc("initialize_player_wallet", {
        p_player_id: player.id,
      });
      if (walletError) {
        return response(500, { error: "player_wallet_unavailable" }, corsHeaders);
      }

      const { error: inventoryError } = await admin.rpc("initialize_player_inventory", {
        p_player_id: player.id,
      });
      if (inventoryError) {
        return response(500, { error: "player_inventory_unavailable" }, corsHeaders);
      }

      const { error: ordersError } = await admin.rpc("initialize_player_orders", {
        p_player_id: player.id,
      });
      if (ordersError) {
        return response(500, { error: "player_orders_unavailable" }, corsHeaders);
      }

      const { data: wallet, error: balanceError } = await admin
        .from("player_wallets")
        .select("coins")
        .eq("player_id", player.id)
        .single();

      if (balanceError || !wallet) {
        return response(500, { error: "player_wallet_unavailable" }, corsHeaders);
      }

      const { token, tokenHash } = await createOpaquePlayerSessionToken();
      const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
      const { data: sessionId, error: sessionError } = await admin.rpc("create_player_session", {
        p_player_id: player.id,
        p_token_hash: tokenHash,
        p_expires_at: expiresAt,
      });

      if (sessionError || !sessionId) {
        return response(500, { error: "player_session_unavailable" }, corsHeaders);
      }

      return response(200, {
        player: {
          id: player.id,
          telegramUserId: telegramUser.telegramUserId,
          username: telegramUser.username,
          displayName: player.display_name,
        },
        wallet: { coins: wallet.coins },
        session: { accessToken: token, expiresAt },
      }, corsHeaders);
    } catch {
      return response(500, { error: "player_session_unavailable" }, corsHeaders);
    }
  };
}
