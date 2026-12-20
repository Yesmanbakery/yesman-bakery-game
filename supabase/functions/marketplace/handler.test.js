import test from "node:test";
import assert from "node:assert/strict";
import { createMarketplaceHandler } from "./handler.js";

const TOKEN = "d".repeat(64);
const PLAYER = "trusted-player-id";
const LISTING = "50000000-0000-4000-8000-000000000001";

function fixture({ session = { playerId: PLAYER }, rpcError = null, listings = [], rateLimitAllowed = true, corsOrigin = "*" } = {}) {
  const state = { calls: [] };
  const admin = {
    async rpc(name, args) {
      state.calls.push({ name, args });
      if (name === "consume_rate_limit") {
        return { data: [{ allowed: rateLimitAllowed, remaining: rateLimitAllowed ? 19 : 0, reset_at: "2026-12-11T12:01:00.000Z" }], error: null };
      }
      return {
        data: [{
          listing_id: LISTING,
          status: "active",
          purchase_id: "purchase-1",
          balance_after: 75,
          item_code: "BREAD_HOUSE",
          quantity: 2,
        }],
        error: rpcError,
      };
    },
    from(table) {
      const query = {
        select() { return query; },
        eq(column, value) { if (column === "seller_player_id") query.sellerPlayerId = value; return query; },
        order() { return query; },
        limit() {
          if (table === "marketplace_listings") {
            const selected = query.sellerPlayerId ? listings.filter((item) => item.seller_player_id === query.sellerPlayerId) : listings.slice(0, 50);
            return Promise.resolve({ data: selected.slice(0, query.sellerPlayerId ? 5 : 50), error: null });
          }
          return Promise.resolve({ data: [], error: null });
        },
        in() { return query; },
        then(resolve, reject) {
          return Promise.resolve({
            data: [{ id: PLAYER, display_name: "Mi Panadería" }, { id: "seller-2", display_name: "Otra Panadería" }],
            error: null,
          }).then(resolve, reject);
        },
      };
      return query;
    },
  };
  const handler = createMarketplaceHandler({
    createAdminClient: () => admin,
    resolveSession: async () => session,
    corsOrigin,
  });
  return { handler, state };
}

function post(body, token = TOKEN) {
  return new Request("https://example.test", {
    method: "POST",
    headers: { "content-type": "application/json", authorization: `Bearer ${token}` },
    body: JSON.stringify(body),
  });
}

test("requires a valid player session", async () => {
  const { handler } = fixture();
  assert.equal((await handler(post({ action: "publish" }, "invalid"))).status, 401);
  const expired = fixture({ session: null });
  assert.equal((await expired.handler(post({ action: "publish", itemCode: "BREAD_HOUSE", quantity: 1, priceCoins: 10, idempotencyKey: "expired-session" }))).status, 401);
});

test("rejects unsupported actions and invalid listing parameters before database mutation", async () => {
  const { handler, state } = fixture();
  assert.equal((await handler(post({ action: "hack" }))).status, 400);
  assert.equal((await handler(post({
    action: "publish", itemCode: "WHEAT_FLOUR", quantity: 1, priceCoins: 10, idempotencyKey: "k1",
  }))).status, 400);
  assert.equal((await handler(post({
    action: "publish", itemCode: "BREAD_HOUSE", quantity: 0, priceCoins: 10, idempotencyKey: "k2",
  }))).status, 400);
  assert.equal(state.calls.filter((call) => call.name.startsWith("marketplace_")).length, 0);
});

test("publishes using the authenticated player identity", async () => {
  const { handler, state } = fixture();
  const response = await handler(post({
    action: "publish", itemCode: "BREAD_HOUSE", quantity: 2, priceCoins: 25,
    idempotencyKey: "publish-1", playerId: "attacker-id",
  }));
  assert.equal(response.status, 200);
  const call = state.calls.find((item) => item.name === "marketplace_publish");
  assert.equal(call.args.p_seller_player_id, PLAYER);
  assert.equal(call.args.p_item_code, "BREAD_HOUSE");
  assert.equal(call.args.p_quantity, 2);
  assert.equal(call.args.p_price_coins, 25);
});

test("cancels using the authenticated player identity", async () => {
  const { handler, state } = fixture();
  const response = await handler(post({
    action: "cancel", listingId: LISTING, idempotencyKey: "cancel-1", sellerPlayerId: "attacker-id",
  }));
  assert.equal(response.status, 200);
  const call = state.calls.find((item) => item.name === "marketplace_cancel");
  assert.equal(call.args.p_seller_player_id, PLAYER);
  assert.equal(call.args.p_listing_id, LISTING);
});

test("buys using the authenticated player identity and returns updated wallet", async () => {
  const { handler, state } = fixture();
  const response = await handler(post({
    action: "buy", listingId: LISTING, idempotencyKey: "buy-1", buyerPlayerId: "attacker-id",
  }));
  assert.equal(response.status, 200);
  const call = state.calls.find((item) => item.name === "marketplace_buy");
  assert.equal(call.args.p_buyer_player_id, PLAYER);
  const body = await response.json();
  assert.equal(body.wallet.coins, 75);
  assert.equal(body.purchase.itemCode, "BREAD_HOUSE");
  assert.equal(body.purchase.quantity, 2);
});

test("lists active offers without exposing seller identifiers", async () => {
  const { handler } = fixture({
    listings: [{
      id: LISTING, seller_player_id: "seller-2", item_code: "BREAD_HOUSE",
      quantity: 2, unit: "units", price_coins: 25, created_at: "2026-12-17T12:00:00.000Z",
    }],
  });
  const response = await handler(new Request("https://example.test", {
    method: "GET", headers: { authorization: `Bearer ${TOKEN}` },
  }));
  assert.equal(response.status, 200);
  const body = await response.json();
  assert.equal(body.listings.length, 1);
  assert.equal(body.listings[0].sellerName, "Otra Panadería");
  assert.equal(body.listings[0].isMine, false);
  assert.equal("seller_player_id" in body.listings[0], false);
});

test("includes the player's own active listings outside the newest 50 public offers", async () => {
  const publicListings = Array.from({ length: 50 }, (_, index) => ({
    id: `60000000-0000-4000-8000-${String(index + 1).padStart(12, "0")}`,
    seller_player_id: "seller-2", item_code: "BREAD_HOUSE", quantity: 1,
    unit: "units", price_coins: 20, created_at: `2026-12-18T12:${String(index).padStart(2, "0")}:00.000Z`,
  }));
  const ownListing = {
    id: LISTING, seller_player_id: PLAYER, item_code: "BREAD_HOUSE", quantity: 2,
    unit: "units", price_coins: 25, created_at: "2026-12-01T12:00:00.000Z",
  };
  const { handler } = fixture({ listings: [...publicListings, ownListing] });
  const response = await handler(new Request("https://example.test", {
    method: "GET", headers: { authorization: `Bearer ${TOKEN}` },
  }));
  assert.equal(response.status, 200);
  const body = await response.json();
  assert.equal(body.listings.length, 51);
  assert.equal(body.listings.find((item) => item.id === LISTING)?.isMine, true);
});

test("rejects unconfigured browser origins before session or database work", async () => {
  const { handler, state } = fixture({ corsOrigin: "https://game.example" });
  const response = await handler(new Request("https://example.test", {
    method: "GET",
    headers: { authorization: `Bearer ${TOKEN}`, origin: "https://attacker.example" },
  }));
  assert.equal(response.status, 403);
  assert.equal((await response.json()).error, "origin_not_allowed");
  assert.equal(state.calls.length, 0);
});

test("returns 429 with Retry-After when the player rate limit is exhausted", async () => {
  const { handler, state } = fixture({ rateLimitAllowed: false });
  const response = await handler(post({
    action: "publish", itemCode: "BREAD_HOUSE", quantity: 1, priceCoins: 10,
    idempotencyKey: "rate-limited",
  }));
  assert.equal(response.status, 429);
  assert.ok(Number(response.headers.get("retry-after")) >= 1);
  assert.equal(state.calls.some((call) => call.name === "marketplace_publish"), false);
});

test("maps transactional conflicts to a safe conflict response", async () => {
  const { handler } = fixture({ rpcError: { code: "23514" } });
  const response = await handler(post({
    action: "buy", listingId: LISTING, idempotencyKey: "buy-conflict",
  }));
  assert.equal(response.status, 409);
});

test("supports preflight and rejects unsupported methods", async () => {
  const { handler } = fixture();
  assert.equal((await handler(new Request("https://example.test", { method: "OPTIONS" }))).status, 200);
  assert.equal((await handler(new Request("https://example.test", { method: "PUT" }))).status, 405);
});
