import "server-only";
import { createClient } from "@supabase/supabase-js";
import { serverEnv } from "@/lib/env";

/**
 * Privileged Supabase client using the SERVICE ROLE key. It BYPASSES Row Level
 * Security, so it must only ever run on the server (webhooks, order creation,
 * admin mutations after a server-side role check).
 *
 * `import "server-only"` makes the build fail if this is ever imported into a
 * Client Component, preventing the service key from leaking to the browser.
 */
export function createAdminClient() {
  return createClient(
    serverEnv.supabaseUrl(),
    serverEnv.supabaseServiceRoleKey(),
    {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    },
  );
}
