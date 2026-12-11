import { createClient } from "npm:@supabase/supabase-js@2";
import { validateTelegramInitData } from "../_shared/telegram-init-data.js";
import { createPlayerSessionHandler } from "./handler.js";

const supabaseUrl = Deno.env.get("SUPABASE_URL");
const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
const telegramBotToken = Deno.env.get("TELEGRAM_BOT_TOKEN");

if (!supabaseUrl || !serviceRoleKey || !telegramBotToken) {
  throw new Error("Player session function is missing required server secrets");
}

const handler = createPlayerSessionHandler({
  validateInitData: validateTelegramInitData,
  getBotToken: () => telegramBotToken,
  createAdminClient: () => createClient(supabaseUrl, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  }),
});

Deno.serve(handler);
