import test from "node:test";
import assert from "node:assert/strict";
import { createBuyFlourHandler } from "./handler.js";

const TOKEN = "c".repeat(64);

function fixture({ session = { playerId: "trusted-player-id" }, rpcError = null, rateLimitAllowed = true } = {}) {
  const state = { rpcName: null, rpcArgs: null };
  const admin = {
    async rpc(name, args) {
      if (name === "consume_rate_limit") {
        return { data: [{ allowed: rateLimitAllowed, remaining: 0, reset_at: "2026-12-11T12:01:00.000Z" }], error: null };
      }
      state.rpcName = name;
      state.rpcArgs = args;
      return {
        data: [{
          ledger_id: "ledger-1",
          balance_after: 90,
          flour_after: 4000,
          kilograms: 2,
          cost_coins: 10,
        }],
        error: rpcError,
      };
    },
  };
  const handler = createBuyFlourHandler({
    createAdminClient: () => admin,
    resolveSession: async () => session,
  });
  return { handler, state };
}

function post(body, token = TOKEN) {
  return new Request("https://example.test", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(body),
  });
}

const validBody = { kilograms: 2, idempotencyKey: "flour-purchase-1" };

test("requires an authenticated player session", async () => {
  const { handler } = fixture();
  assert.equal((await handler(post(validBody, "bad"))).status, 401);
});

test("rejects expired player sessions", async () => {
  const { handler } = fixture({ session: null });
  assert.equal((await handler(post(validBody))).status, 401);
});

test("validates quantity and idempotency key before calling the database", async () => {
  const { handler, state } = fixture();
  assert.equal((await handler(post({ ...validBody, kilograms: 11 }))).status, 400);
  assert.equal(state.rpcName, null);
  assert.equal((await handler(post({ ...validBody, kilograms: 0 }))).status, 400);
  assert.equal((await handler(post({ ...validBody, idempotencyKey: "bad key" }))).status, 400);
});

test("uses the player identity from the session, never the request body", async () => {
  const { handler, state } = fixture();
  const response = await handler(post({ ...validBody, playerId: "attacker-player-id" }));
  assert.equal(response.status, 200);
  assert.equal(state.rpcName, "purchase_flour");
  assert.equal(state.rpcArgs.p_player_id, "trusted-player-id");
  assert.equal(state.rpcArgs.p_kilograms, 2);
  const body = await response.json();
  assert.deepEqual(body.purchase, { kilograms: 2, costCoins: 10 });
  assert.equal(body.wallet.coins, 90);
  assert.equal(body.inventory.flourGrams, 4000);
});

test("maps insufficient funds to a conflict response", async () => {
  const { handler } = fixture({ rpcError: { code: "23514" } });
  const response = await handler(post(validBody));
  assert.equal(response.status, 409);
  assert.equal((await response.json()).error, "flour_purchase_not_available");
});

test("maps missing player economy to not found", async () => {
  const { handler } = fixture({ rpcError: { code: "P0002" } });
  assert.equal((await handler(post(validBody))).status, 404);
});

test("maps invalid database arguments to a client error", async () => {
  const { handler } = fixture({ rpcError: { code: "22023" } });
  assert.equal((await handler(post(validBody))).status, 400);
});

test("supports preflight and rejects unsupported methods", async () => {
  const { handler } = fixture();
  assert.equal((await handler(new Request("https://example.test", { method: "OPTIONS" }))).status, 200);
  assert.equal((await handler(new Request("https://example.test", { method: "GET" }))).status, 405);
});

test("blocks purchases when the player's request limit is exceeded", async () => {
  const { handler, state } = fixture({ rateLimitAllowed: false });
  const response = await handler(post(validBody));
  assert.equal(response.status, 429);
  assert.equal(response.headers.get("retry-after"), "1");
  assert.equal(state.rpcName, null);
});
