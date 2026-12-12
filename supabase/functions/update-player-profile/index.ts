import { requireGameCorsOrigin } from "../_shared/cors.js";
import { createClient } from "npm:@supabase/supabase-js@2";
import { createUpdatePlayerProfileHandler } from "./handler.js";

const supabaseUrl = Deno.env.get("SUPABASE_URL");
const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

const corsOrigin = requireGameCorsOrigin(Deno.env.get("GAME_CORS_ORIGIN"));

if (!supabaseUrl || !serviceRoleKey) {
  throw new Error("Update player profile function is missing required Supabase secrets");
}

const handler = createUpdatePlayerProfileHandler({
  corsOrigin,
  createAdminClient: () => createClient(supabaseUrl, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  }),
});

Deno.serve(handler);
