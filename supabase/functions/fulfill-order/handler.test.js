import test from "node:test";
import assert from "node:assert/strict";
import { createFulfillOrderHandler } from "./handler.js";

const TOKEN = "b".repeat(64);
const ORDER = "50000000-0000-4000-8000-000000000001";
const JOB = "40000000-0000-4000-8000-000000000001";

function fixture({ session = { playerId: "trusted-player-id" }, rpcError = null } = {}) {
  const state = { rpcName: null, rpcArgs: null };
  const admin = {
    async rpc(name, args) {
      if (name === "consume_rate_limit") {
        return { data: [{ allowed: true, remaining: 19, reset_at: "2026-12-11T12:01:00.000Z" }], error: null };
      }
      state.rpcName = name;
      state.rpcArgs = args;
      return {
        data: [{
          order_id: ORDER,
          ledger_id: "ledger-1",
          balance_after: 137,
          product_code: "BREAD_HOUSE",
          quantity_after: 1,
          bread_after: 1,
        }],
        error: rpcError,
      };
    },
  };
  const handler = createFulfillOrderHandler({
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

const validBody = { orderId: ORDER, productionJobId: JOB, idempotencyKey: "deliver-order-1" };

test("requires an authenticated player session", async () => {
  const { handler } = fixture();
  assert.equal((await handler(post(validBody, "bad"))).status, 401);
});

test("rejects expired player sessions", async () => {
  const { handler } = fixture({ session: null });
  assert.equal((await handler(post(validBody))).status, 401);
});

test("validates order, job and idempotency identifiers", async () => {
  const { handler, state } = fixture();
  assert.equal((await handler(post({ ...validBody, orderId: "not-a-uuid" }))).status, 400);
  assert.equal(state.rpcName, null);
});

test("uses only the player identity resolved from the session", async () => {
  const { handler, state } = fixture();
  const response = await handler(post({ ...validBody, playerId: "attacker-player-id" }));
  assert.equal(response.status, 200);
  assert.equal(state.rpcName, "fulfill_customer_order");
  assert.equal(state.rpcArgs.p_player_id, "trusted-player-id");
  assert.equal(state.rpcArgs.p_order_id, ORDER);
  assert.equal(state.rpcArgs.p_production_job_id, JOB);
  const body = await response.json();
  assert.equal(body.order.status, "fulfilled");
  assert.equal(body.wallet.coins, 137);
  assert.equal(body.inventory.productCode, "BREAD_HOUSE");
  assert.equal(body.inventory.quantity, 1);
  assert.equal(body.inventory.breadUnits, 1);
});

test("maps unavailable stock or already fulfilled orders to a conflict", async () => {
  const { handler } = fixture({ rpcError: { code: "23514" } });
  assert.equal((await handler(post(validBody))).status, 409);
});

test("maps missing orders to not found", async () => {
  const { handler } = fixture({ rpcError: { code: "P0002" } });
  assert.equal((await handler(post(validBody))).status, 404);
});

test("supports preflight and rejects unsupported methods", async () => {
  const { handler } = fixture();
  assert.equal((await handler(new Request("https://example.test", { method: "OPTIONS" }))).status, 200);
  assert.equal((await handler(new Request("https://example.test", { method: "GET" }))).status, 405);
});
