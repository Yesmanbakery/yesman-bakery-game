import { createClient } from "npm:@supabase/supabase-js@2";
import { createEnqueueProductionHandler } from "./handler.js";

const supabaseUrl = Deno.env.get("SUPABASE_URL");
const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

if (!supabaseUrl || !serviceRoleKey) {
  throw new Error("Enqueue production function is missing required Supabase secrets");
}

const handler = createEnqueueProductionHandler({
  createAdminClient: () => createClient(supabaseUrl, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  }),
});

Deno.serve(handler);
