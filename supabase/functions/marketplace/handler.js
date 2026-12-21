import { isAllowedRequestOrigin } from "../_shared/request-origin.js";
import { resolvePlayerSession } from "../_shared/player-session.js";
import { consumeRateLimit } from "../_shared/rate-limit.js";
import { readJsonBody } from "../_shared/request-body.js";

const JSON_HEADERS = {
  "content-type": "application/json; charset=utf-8",
  "cache-control": "no-store",
};
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const IDEMPOTENCY = /^[A-Za-z0-9._:-]{1,80}$/;

function reply(status, body, corsHeaders, extraHeaders = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...JSON_HEADERS, ...corsHeaders, ...extraHeaders },
  });
}

function mapRpcError(error, action) {
  const message = String(error?.message ?? "").toLowerCase();
  if (message.includes("insufficient coins")) return [409, "insufficient_funds"];
  if (message.includes("insufficient available item quantity")) return [409, "insufficient_marketplace_inventory"];
  if (error?.code === "22023") return [400, "invalid_marketplace_request"];
  if (error?.code === "P0002") return [404, action === "buy" ? "listing_not_found" : "marketplace_resource_not_found"];
  if (error?.code === "23505" || error?.code === "23514") return [409, "marketplace_action_unavailable"];
  return [500, "marketplace_unavailable"];
}

export function createMarketplaceHandler({
  createAdminClient,
  resolveSession = resolvePlayerSession,
  corsOrigin = "*",
}) {
  const corsHeaders = {
    "access-control-allow-origin": corsOrigin,
    "access-control-allow-methods": "GET, POST, OPTIONS",
    "access-control-allow-headers": "authorization, x-client-info, apikey, content-type",
    "vary": "Origin",
  };

  return async function handleMarketplace(request) {
    if (!isAllowedRequestOrigin(request, corsOrigin)) {
      return reply(403, { error: "origin_not_allowed" }, corsHeaders);
    }
    if (request.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
    if (request.method !== "GET" && request.method !== "POST") {
      return reply(405, { error: "method_not_allowed" }, corsHeaders);
    }

    const authorization = request.headers.get("authorization") ?? "";
    const match = authorization.match(/^Bearer ([a-f0-9]{64})$/);
    if (!match) return reply(401, { error: "player_session_required" }, corsHeaders);

    let body = null;
    if (request.method === "POST") {
      const parsedBody = await readJsonBody(request);
      if (!parsedBody.ok) return reply(parsedBody.status, { error: parsedBody.error }, corsHeaders);
      body = parsedBody.value;
    }

    const action = request.method === "GET" ? "list" : body?.action;
    if (!["list", "publish", "cancel", "buy"].includes(action)) {
      return reply(400, { error: "invalid_marketplace_action" }, corsHeaders);
    }

    if (action === "publish") {
      if (body?.itemCode !== "BREAD_HOUSE"
        || !Number.isSafeInteger(body?.quantity) || body.quantity < 1 || body.quantity > 100
        || !Number.isSafeInteger(body?.priceCoins) || body.priceCoins < 1 || body.priceCoins > 1000000
        || typeof body?.idempotencyKey !== "string" || !IDEMPOTENCY.test(body.idempotencyKey)) {
        return reply(400, { error: "invalid_marketplace_listing" }, corsHeaders);
      }
    } else if (action === "cancel" || action === "buy") {
      if (typeof body?.listingId !== "string" || !UUID.test(body.listingId)
        || typeof body?.idempotencyKey !== "string" || !IDEMPOTENCY.test(body.idempotencyKey)) {
        return reply(400, { error: "invalid_marketplace_request" }, corsHeaders);
      }
    }

    try {
      const admin = createAdminClient();
      const session = await resolveSession(admin, match[1]);
      if (!session) return reply(401, { error: "player_session_invalid_or_expired" }, corsHeaders);

      const limits = { list: 30, publish: 10, cancel: 20, buy: 20 };
      const rateLimit = await consumeRateLimit(admin, `marketplace:${action}:${session.playerId}`, limits[action], 60);
      if (!rateLimit.allowed) {
        const retryAfter = Math.max(1, Math.ceil((Date.parse(rateLimit.resetAt) - Date.now()) / 1000));
        return reply(429, { error: "too_many_requests" }, corsHeaders, { "retry-after": String(retryAfter) });
      }

      if (action === "list") {
        const listingQuery = () => admin.from("marketplace_listings")
          .select("id, seller_player_id, item_code, quantity, unit, price_coins, created_at")
          .eq("status", "active")
          .order("created_at", { ascending: false });
        const [publicResult, ownResult] = await Promise.all([
          listingQuery().limit(50),
          listingQuery().eq("seller_player_id", session.playerId).limit(5),
        ]);
        if (publicResult.error || ownResult.error) throw new Error("marketplace_listings_read_failed");

        // Keep the public feed bounded while always including the seller's own
        // active listings, even when they are older than the newest 50 offers.
        const listingsById = new Map();
        for (const item of [...(publicResult.data ?? []), ...(ownResult.data ?? [])]) {
          listingsById.set(item.id, item);
        }
        const listings = [...listingsById.values()];
        const sellerIds = [...new Set(listings.map((item) => item.seller_player_id))];
        const sellersResult = sellerIds.length > 0
          ? await admin.from("players").select("id, display_name").in("id", sellerIds).eq("status", "active")
          : { data: [], error: null };
        if (sellersResult.error) throw new Error("marketplace_sellers_read_failed");
        const sellerNames = new Map((sellersResult.data ?? []).map((seller) => [seller.id, seller.display_name]));
        return reply(200, {
          listings: (listings ?? []).map((item) => ({
            id: item.id,
            itemCode: item.item_code,
            quantity: item.quantity,
            unit: item.unit,
            priceCoins: item.price_coins,
            createdAt: item.created_at,
            sellerName: sellerNames.get(item.seller_player_id) || "Panadero",
            isMine: item.seller_player_id === session.playerId,
          })),
        }, corsHeaders);
      }

      const rpcByAction = {
        publish: ["marketplace_publish", {
          p_seller_player_id: session.playerId,
          p_item_code: body.itemCode,
          p_quantity: body.quantity,
          p_price_coins: body.priceCoins,
          p_idempotency_key: body.idempotencyKey,
        }],
        cancel: ["marketplace_cancel", {
          p_seller_player_id: session.playerId,
          p_listing_id: body.listingId,
          p_idempotency_key: body.idempotencyKey,
        }],
        buy: ["marketplace_buy", {
          p_buyer_player_id: session.playerId,
          p_listing_id: body.listingId,
          p_idempotency_key: body.idempotencyKey,
        }],
      };
      const [rpcName, rpcArgs] = rpcByAction[action];
      const { data, error } = await admin.rpc(rpcName, rpcArgs);
      if (error) {
        const [status, code] = mapRpcError(error, action);
        return reply(status, { error: code }, corsHeaders);
      }
      const result = Array.isArray(data) ? data[0] : null;
      if (!result) return reply(500, { error: "marketplace_unavailable" }, corsHeaders);

      if (action === "publish") {
        return reply(200, { listing: { id: result.listing_id, status: result.status } }, corsHeaders);
      }
      if (action === "cancel") {
        return reply(200, { listing: { id: result.listing_id, status: result.status } }, corsHeaders);
      }
      return reply(200, {
        purchase: { id: result.purchase_id, itemCode: result.item_code, quantity: result.quantity },
        wallet: { coins: result.balance_after },
      }, corsHeaders);
    } catch {
      return reply(500, { error: "marketplace_unavailable" }, corsHeaders);
    }
  };
}
