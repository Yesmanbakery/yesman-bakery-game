import test from "node:test";
import assert from "node:assert/strict";
import { createEnqueueProductionHandler } from "./handler.js";

function fixture({ session = { playerId: "trusted-player-id" }, rpcError = null } = {}) {
  const state = { rpcArgs: null, rpcName: null };
  const admin = {
    async rpc(name, args) {
      if (name === "consume_rate_limit") {
        return { data: [{ allowed: true, remaining: 19, reset_at: "2026-12-11T12:01:00.000Z" }], error: null };
      }
      state.rpcName = name;
      state.rpcArgs = args;
      return {
        data: [{
          job_id: "job-123",
          job_status: "processing",
          queue_position: 1,
          ready_at: "2026-12-11T18:00:00.000Z",
          coins_after: 112,
          flour_after: 10000,
        }],
        error: rpcError,
      };
    },
  };
  const handler = createEnqueueProductionHandler({
    createAdminClient: () => admin,
    resolveSession: async () => session,
  });
  return { handler, state };
}

function post(body, token = "a".repeat(64)) {
  return new Request("https://example.test", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(body),
  });
}

const validBody = {
  recipeCode: "BREAD_HOUSE",
  recipeVersion: 1,
  idempotencyKey: "test-production-1",
};

test("requires an authenticated player session", async () => {
  const { handler } = fixture();
  const response = await handler(post(validBody, "bad"));
  assert.equal(response.status, 401);
});

test("rejects an expired player session", async () => {
  const { handler } = fixture({ session: null });
  const response = await handler(post(validBody));
  assert.equal(response.status, 401);
});

test("validates recipe and idempotency request fields", async () => {
  const { handler, state } = fixture();
  const response = await handler(post({ ...validBody, recipeVersion: 0 }));
  assert.equal(response.status, 400);
  assert.equal(state.rpcName, null);
});

test("uses the player identity from the session, not the request body", async () => {
  const { handler, state } = fixture();
  const response = await handler(post({ ...validBody, playerId: "attacker-player-id" }));
  assert.equal(response.status, 200);
  assert.equal(state.rpcName, "enqueue_production");
  assert.equal(state.rpcArgs.p_player_id, "trusted-player-id");
  assert.equal(state.rpcArgs.p_recipe_code, "BREAD_HOUSE");
  const data = await response.json();
  assert.equal(data.job.id, "job-123");
  assert.equal(data.job.status, "processing");
  assert.equal(data.wallet.coins, 112);
  assert.equal(data.inventory.flourGrams, 10000);
});

test("maps insufficient resources and full queues to a conflict response", async () => {
  const { handler } = fixture({ rpcError: { code: "23514" } });
  const response = await handler(post(validBody));
  assert.equal(response.status, 409);
  assert.equal((await response.json()).error, "production_not_available");
});

test("maps malformed idempotency operations to a client error", async () => {
  const { handler } = fixture({ rpcError: { code: "22023" } });
  const response = await handler(post(validBody));
  assert.equal(response.status, 400);
});
