import { createClient } from "npm:@supabase/supabase-js@2";
import { createFulfillOrderHandler } from "./handler.js";

const supabaseUrl = Deno.env.get("SUPABASE_URL");
const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

if (!supabaseUrl || !serviceRoleKey) {
  throw new Error("Supabase server configuration is missing");
}

const handle = createFulfillOrderHandler({
  createAdminClient: () => createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  }),
  corsOrigin: Deno.env.get("GAME_CORS_ORIGIN") ?? "*",
});

Deno.serve(handle);
