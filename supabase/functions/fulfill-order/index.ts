import { requireGameCorsOrigin } from "../_shared/cors.js";
import { createClient } from "npm:@supabase/supabase-js@2";
import { createFulfillOrderHandler } from "./handler.js";

const supabaseUrl = Deno.env.get("SUPABASE_URL");
const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

const corsOrigin = requireGameCorsOrigin(Deno.env.get("GAME_CORS_ORIGIN"));

if (!supabaseUrl || !serviceRoleKey) {
  throw new Error("Supabase server configuration is missing");
}

const handle = createFulfillOrderHandler({
  createAdminClient: () => createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  }),
  corsOrigin,
});

Deno.serve(handle);
