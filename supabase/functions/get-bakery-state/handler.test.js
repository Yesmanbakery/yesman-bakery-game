import test from "node:test";
import assert from "node:assert/strict";
import { createGetBakeryStateHandler } from "./handler.js";

const TOKEN = "a".repeat(64);
const PLAYER = "trusted-player-id";

function makeQuery(data, state, table) {
  const filters = [];
  const query = {
    select(columns) { state.reads.push({ table, columns }); return query; },
    eq(column, value) { filters.push({ column, value, operator: "eq" }); state.filters.push({ table, column, value }); return query; },
    in(column, value) { filters.push({ column, value, operator: "in" }); state.filters.push({ table, column, value }); return query; },
    order(column, options) { state.orders.push({ table, column, ascending: options?.ascending }); return query; },
    limit() { return query; },
    maybeSingle: async () => ({ data, error: null }),
    then(resolve, reject) {
      // Only the new fulfilled-job lookup needs realistic row filtering here.
      // Other fixture rows intentionally omit ownership columns because the
      // existing tests verify that the handler applies those filters.
      const filtersCustomerOrders = table === "customer_orders";
      const rows = filtersCustomerOrders && Array.isArray(data)
        ? data.filter((row) => filters.every((filter) => {
          if (filter.operator === "in") return filter.value.includes(row[filter.column]);
          return row[filter.column] === filter.value;
        }))
        : data;
      return Promise.resolve({ data: rows, error: null }).then(resolve, reject);
    },
  };
  return query;
}

function fixture({ session = { playerId: PLAYER }, refreshError = null, progression = { level: 2, total_xp: 120 } } = {}) {
  const state = { rpcCalls: [], reads: [], filters: [], orders: [] };
  const data = {
    players: { telegram_username: "panadero", display_name: "Mi Panadería" },
    player_wallets: { coins: 112 },
    player_inventory: [
      { item_code: "WHEAT_FLOUR", quantity: 10000, unit: "grams" },
      { item_code: "BREAD_HOUSE", quantity: 2, unit: "units" },
    ],
    production_jobs: [
      {
        id: "job-1", recipe_code: "BREAD_HOUSE", recipe_version: 1,
        status: "processing", queue_position: 1,
        started_at: "2026-12-11T10:00:00.000Z",
        ready_at: "2026-12-11T10:05:00.000Z", completed_at: null,
      },
      {
        id: "job-used", recipe_code: "BREAD_HOUSE", recipe_version: 1,
        status: "completed", queue_position: 2,
        started_at: "2026-12-11T09:00:00.000Z",
        ready_at: "2026-12-11T09:05:00.000Z", completed_at: "2026-12-11T09:05:00.000Z",
      },
    ],
    customer_orders: [
      {
        id: "order-1", player_id: PLAYER, product_code: "BREAD_HOUSE", quantity: 1,
        reward_coins: 25, status: "open", fulfilled_job_id: null,
        created_at: "2026-12-11T09:00:00.000Z",
      },
      {
        id: "order-old", player_id: PLAYER, product_code: "BREAD_HOUSE", quantity: 1,
        reward_coins: 25, status: "fulfilled", fulfilled_job_id: "job-used",
        created_at: "2026-12-10T09:00:00.000Z",
      },
    ],
    player_progress: progression,
    recipe_versions: [
      { recipe_code: "BREAD_HOUSE", version: 1, output_item_code: "BREAD_HOUSE" },
    ],
  };
  const admin = {
    async rpc(name, args) {
      if (name === "consume_rate_limit") {
        return { data: [{ allowed: true, remaining: 59, reset_at: "2026-12-11T12:01:00.000Z" }], error: null };
      }
      state.rpcCalls.push({ name, args });
      return { data: 0, error: refreshError };
    },
    from(table) { return makeQuery(data[table], state, table); },
  };
  const handler = createGetBakeryStateHandler({
    createAdminClient: () => admin,
    resolveSession: async () => session,
  });
  return { handler, state };
}

function get(token = TOKEN) {
  return new Request("https://example.test", {
    method: "GET",
    headers: { authorization: `Bearer ${token}` },
  });
}

test("requires an opaque player session", async () => {
  const { handler } = fixture();
  assert.equal((await handler(get("invalid"))).status, 401);
});

test("rejects expired or unknown sessions", async () => {
  const { handler } = fixture({ session: null });
  assert.equal((await handler(get())).status, 401);
});

test("refreshes server-side production before reading player state", async () => {
  const { handler, state } = fixture();
  const response = await handler(get());
  assert.equal(response.status, 200);
  assert.equal(state.rpcCalls[0].name, "refresh_bakery_state");
  assert.deepEqual(state.rpcCalls[0].args, { p_player_id: PLAYER });
  assert.deepEqual(state.orders.find((entry) => entry.table === "production_jobs"), {
    table: "production_jobs", column: "created_at", ascending: false,
  });
  assert.equal(state.reads.length, 8);
});

test("returns wallet, inventory, production, orders and progression", async () => {
  const { handler } = fixture();
  const response = await handler(get());
  const body = await response.json();
  assert.equal(body.wallet.coins, 112);
  assert.equal(body.inventory.flourGrams, 10000);
  assert.equal(body.inventory.breadUnits, 2);
  assert.equal(body.production.jobs.length, 1);
  assert.equal(body.production.jobs[0].status, "processing");
  assert.equal(body.production.jobs[0].outputItemCode, "BREAD_HOUSE");
  assert.ok(!body.production.jobs.some((job) => job.id === "job-used"));
  assert.equal(body.orders.length, 1);
  assert.equal(body.orders[0].rewardCoins, 25);
  assert.deepEqual(body.progress, { level: 2, totalXp: 120, xpIntoLevel: 20, xpForNextLevel: 100 });
  assert.ok(body.serverTime);
});

test("defaults progression for players without XP history", async () => {
  const { handler } = fixture({ progression: null });
  const response = await handler(get());
  const body = await response.json();
  assert.deepEqual(body.progress, { level: 1, totalXp: 0, xpIntoLevel: 0, xpForNextLevel: 100 });
});

test("uses only the player id resolved from the session", async () => {
  const { handler, state } = fixture();
  const response = await handler(new Request("https://example.test?playerId=attacker", {
    method: "GET",
    headers: { authorization: `Bearer ${TOKEN}` },
  }));
  assert.equal(response.status, 200);
  const ownershipFilters = state.filters.filter((filter) => filter.column === "player_id"
    || filter.column === "id");
  assert.ok(ownershipFilters.length >= 7);
  assert.ok(ownershipFilters.every((filter) => filter.value === PLAYER));
  assert.equal(state.rpcCalls[0].args.p_player_id, PLAYER);
});

test("does not return state when server refresh fails", async () => {
  const { handler, state } = fixture({ refreshError: { code: "XX000" } });
  const response = await handler(get());
  assert.equal(response.status, 500);
  assert.equal(state.reads.length, 0);
});

test("supports preflight and rejects unsupported methods", async () => {
  const { handler } = fixture();
  assert.equal((await handler(new Request("https://example.test", { method: "OPTIONS" }))).status, 200);
  assert.equal((await handler(new Request("https://example.test", { method: "POST" }))).status, 405);
});
