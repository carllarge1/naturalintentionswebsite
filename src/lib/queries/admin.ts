import "server-only";
import { createClient } from "@/lib/supabase/server";

/** Aggregate stats for the dashboard overview. Admin RLS grants full access. */
export async function getAdminStats() {
  const supabase = await createClient();
  const head = { count: "exact" as const, head: true };

  const [
    revenueRes,
    totalOrdersRes,
    toFulfilRes,
    dispatchedRes,
    deliveredRes,
    cancelledRes,
    customersRes,
    subsRes,
    lowStockRes,
  ] = await Promise.all([
    supabase.from("orders").select("total_cents").eq("payment_status", "succeeded"),
    supabase.from("orders").select("*", head).neq("status", "awaiting_payment"),
    supabase
      .from("orders")
      .select("*", head)
      .in("status", ["paid", "processing", "preparing_shipment"]),
    supabase.from("orders").select("*", head).eq("status", "dispatched"),
    supabase.from("orders").select("*", head).eq("status", "delivered"),
    supabase.from("orders").select("*", head).eq("status", "cancelled"),
    supabase.from("profiles").select("*", head),
    supabase.from("subscriptions").select("*", head).eq("status", "active"),
    supabase
      .from("products")
      .select("*", head)
      .eq("is_published", true)
      .eq("track_inventory", true)
      .lte("stock_quantity", 5),
  ]);

  const revenueCents = (revenueRes.data ?? []).reduce(
    (n: number, r: { total_cents: number }) => n + r.total_cents,
    0,
  );

  return {
    revenueCents,
    totalOrders: totalOrdersRes.count ?? 0,
    toFulfil: toFulfilRes.count ?? 0,
    dispatched: dispatchedRes.count ?? 0,
    delivered: deliveredRes.count ?? 0,
    cancelled: cancelledRes.count ?? 0,
    customers: customersRes.count ?? 0,
    activeSubscriptions: subsRes.count ?? 0,
    lowStock: lowStockRes.count ?? 0,
  };
}

export async function getRecentOrders(limit = 8) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("orders")
    .select("id, order_number, status, total_cents, customer_email, created_at")
    .neq("status", "awaiting_payment")
    .order("created_at", { ascending: false })
    .limit(limit);
  return data ?? [];
}

export async function getLowStockProducts(limit = 8) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("products")
    .select("id, name, slug, stock_quantity")
    .eq("is_published", true)
    .eq("track_inventory", true)
    .lte("stock_quantity", 5)
    .order("stock_quantity", { ascending: true })
    .limit(limit);
  return data ?? [];
}
