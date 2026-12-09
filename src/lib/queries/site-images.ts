import "server-only";
import { createClient } from "@/lib/supabase/server";
import { publicEnv } from "@/lib/env";
import type { SiteImageMap, SiteImageRecord } from "@/lib/site-images";

/**
 * Fetch all dashboard-managed site photos as a key → record map.
 * Defensive: returns {} when Supabase isn't configured or unreachable, so
 * every slot gracefully falls back to its placeholder.
 */
export async function getSiteImages(): Promise<SiteImageMap> {
  if (!publicEnv.supabaseUrl || !publicEnv.supabaseAnonKey) return {};
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("site_images")
      .select("key, storage_path, alt_text");
    if (error) throw error;
    const map: SiteImageMap = {};
    for (const row of (data as SiteImageRecord[]) ?? []) map[row.key] = row;
    return map;
  } catch {
    return {};
  }
}
