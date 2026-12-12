import { requireGameCorsOrigin } from "../_shared/cors.js";
import { createClient } from "npm:@supabase/supabase-js@2";
import { validateTelegramInitData } from "../_shared/telegram-init-data.js";
import { createPlayerSessionHandler } from "./handler.js";

const supabaseUrl = Deno.env.get("SUPABASE_URL");
const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
const telegramBotToken = Deno.env.get("TELEGRAM_BOT_TOKEN");

const corsOrigin = requireGameCorsOrigin(Deno.env.get("GAME_CORS_ORIGIN"));

if (!supabaseUrl || !serviceRoleKey || !telegramBotToken) {
  throw new Error("Player session function is missing required server secrets");
}

const handler = createPlayerSessionHandler({
  validateInitData: validateTelegramInitData,
  getBotToken: () => telegramBotToken,
  corsOrigin,
  createAdminClient: () => createClient(supabaseUrl, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  }),
});

Deno.serve(handler);
