import { isAllowedRequestOrigin } from "../_shared/request-origin.js";
import { resolvePlayerSession } from "../_shared/player-session.js";
import { consumeRateLimit } from "../_shared/rate-limit.js";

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

function unwrap(result, label) {
  if (result?.error) throw new Error(label);
  return result?.data ?? null;
}

export function createGetBakeryStateHandler({
  createAdminClient,
  resolveSession = resolvePlayerSession,
  corsOrigin = "*",
}) {
  const corsHeaders = {
    "access-control-allow-origin": corsOrigin,
    "access-control-allow-methods": "GET, OPTIONS",
    "access-control-allow-headers": "authorization, x-client-info, apikey, content-type",
    "vary": "Origin",
  };

  return async function handleGetBakeryState(request) {
    if (!isAllowedRequestOrigin(request, corsOrigin)) {
      return reply(403, { error: "origin_not_allowed" }, corsHeaders);
    }
    if (request.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
    if (request.method !== "GET") {
      return reply(405, { error: "method_not_allowed" }, corsHeaders);
    }

    const authorization = request.headers.get("authorization") ?? "";
    const match = authorization.match(/^Bearer ([a-f0-9]{64})$/);
    if (!match) return reply(401, { error: "player_session_required" }, corsHeaders);

    try {
      const admin = createAdminClient();
      const session = await resolveSession(admin, match[1]);
      if (!session) {
        return reply(401, { error: "player_session_invalid_or_expired" }, corsHeaders);
      }

      const rateLimit = await consumeRateLimit(
        admin, `state:${session.playerId}`, 60, 60,
      );
      if (!rateLimit.allowed) {
        const retryAfter = Math.max(1, Math.ceil((Date.parse(rateLimit.resetAt) - Date.now()) / 1000));
        return reply(429, { error: "too_many_requests" }, corsHeaders, { "retry-after": String(retryAfter) });
      }

      // Refresh using server time before reading, so offline production is authoritative.
      const refreshed = await admin.rpc("refresh_bakery_state", {
        p_player_id: session.playerId,
      });
      if (refreshed?.error) {
        if (refreshed.error.code === "P0002") {
          return reply(401, { error: "player_unavailable" }, corsHeaders);
        }
        throw new Error("Unable to refresh bakery state");
      }

      const orderRefresh = await admin.rpc("refresh_customer_orders", {
        p_player_id: session.playerId,
      });
      if (orderRefresh?.error) throw new Error("Unable to refresh customer orders");

      const [playerResult, walletResult, inventoryResult, jobsResult, ordersResult, progressResult] =
        await Promise.all([
          admin.from("players")
            .select("telegram_username, display_name")
            .eq("id", session.playerId)
            .maybeSingle(),
          admin.from("player_wallets")
            .select("coins")
            .eq("player_id", session.playerId)
            .maybeSingle(),
          admin.from("player_inventory")
            .select("item_code, quantity, unit")
            .eq("player_id", session.playerId),
          admin.from("production_jobs")
            .select("id, recipe_code, recipe_version, status, queue_position, started_at, ready_at, completed_at")
            .eq("player_id", session.playerId)
            .in("status", ["queued", "processing", "completed"])
            .order("created_at", { ascending: false })
            .limit(30),
          admin.from("customer_orders")
            .select("id, product_code, quantity, reward_coins, status, created_at")
            .eq("player_id", session.playerId)
            .eq("status", "open")
            .order("created_at", { ascending: true })
            .limit(6),
          admin.from("player_progress")
            .select("level, total_xp")
            .eq("player_id", session.playerId)
            .maybeSingle(),
        ]);

      const player = unwrap(playerResult, "player_read_failed");
      const wallet = unwrap(walletResult, "wallet_read_failed");
      const inventory = unwrap(inventoryResult, "inventory_read_failed") ?? [];
      const jobs = unwrap(jobsResult, "jobs_read_failed") ?? [];
      const orders = unwrap(ordersResult, "orders_read_failed") ?? [];
      const progress = unwrap(progressResult, "progress_read_failed");

      const recipeCodes = [...new Set(jobs
        .map((job) => job.recipe_code)
        .filter((code) => typeof code === "string"))];
      const recipesResult = recipeCodes.length > 0
        ? await admin.from("recipe_versions")
          .select("recipe_code, version, output_item_code")
          .in("recipe_code", recipeCodes)
        : { data: [], error: null };
      const recipes = unwrap(recipesResult, "recipes_read_failed") ?? [];
      const outputCodeByRecipeVersion = new Map(
        recipes.map((recipe) => [
          `${recipe.recipe_code}:${recipe.version}`,
          recipe.output_item_code,
        ]),
      );

      if (!player || !wallet) {
        return reply(409, { error: "bakery_profile_incomplete" }, corsHeaders);
      }

      // A completed production batch can fulfill only one order. Hide batches
      // already linked to fulfilled orders so the UI never offers a dead-end action.
      const completedJobIds = jobs
        .filter((job) => job.status === "completed" && typeof job.id === "string")
        .map((job) => job.id);
      let availableJobs = jobs;
      if (completedJobIds.length > 0) {
        const fulfilledJobsResult = await admin.from("customer_orders")
          .select("fulfilled_job_id")
          .eq("player_id", session.playerId)
          .eq("status", "fulfilled")
          .in("fulfilled_job_id", completedJobIds);
        const fulfilledJobs = unwrap(fulfilledJobsResult, "fulfilled_jobs_read_failed") ?? [];
        const usedJobIds = new Set(fulfilledJobs
          .map((order) => order.fulfilled_job_id)
          .filter((id) => typeof id === "string"));
        availableJobs = jobs.filter((job) => !usedJobIds.has(job.id));
      }

      const inventoryByCode = Object.fromEntries(
        inventory.map((item) => [item.item_code, { quantity: item.quantity, unit: item.unit }]),
      );

      return reply(200, {
        player: {
          username: player.telegram_username,
          displayName: player.display_name,
        },
        progress: {
          level: progress?.level ?? 1,
          totalXp: progress?.total_xp ?? 0,
          xpIntoLevel: (progress?.total_xp ?? 0) % 100,
          xpForNextLevel: 100,
        },
        wallet: { coins: wallet.coins },
        inventory: {
          flourGrams: inventoryByCode.WHEAT_FLOUR?.quantity ?? 0,
          breadUnits: inventoryByCode.BREAD_HOUSE?.quantity ?? 0,
          items: inventoryByCode,
        },
        production: {
          jobs: availableJobs.map((job) => ({
            id: job.id,
            recipeCode: job.recipe_code,
            recipeVersion: job.recipe_version,
            outputItemCode: outputCodeByRecipeVersion.get(
              `${job.recipe_code}:${job.recipe_version}`,
            ) ?? job.recipe_code,
            status: job.status,
            queuePosition: job.queue_position,
            startedAt: job.started_at,
            readyAt: job.ready_at,
            completedAt: job.completed_at,
          })),
        },
        orders: orders.map((order) => ({
          id: order.id,
          productCode: order.product_code,
          quantity: order.quantity,
          rewardCoins: order.reward_coins,
          createdAt: order.created_at,
        })),
        serverTime: new Date().toISOString(),
      }, corsHeaders);
    } catch {
      return reply(500, { error: "bakery_state_unavailable" }, corsHeaders);
    }
  };
}
