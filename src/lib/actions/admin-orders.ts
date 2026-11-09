"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { ORDER_STATUS_FLOW, statusLabel, type OrderStatus } from "@/lib/orders";
import { sendEmail } from "@/lib/email/resend";
import { orderStatusEmail } from "@/lib/email/templates";
import { publicEnv } from "@/lib/env";

const NOTIFY_STATUSES: OrderStatus[] = [
  "processing",
  "preparing_shipment",
  "dispatched",
  "delivered",
  "cancelled",
  "refunded",
];

export type AdminActionState = { ok?: boolean; error?: string; message?: string };

async function logActivity(
  supabase: Awaited<ReturnType<typeof createClient>>,
  adminId: string | undefined,
  action: string,
  entityId: string,
  details: Record<string, unknown>,
) {
  if (!adminId) return;
  await supabase.from("admin_activity_logs").insert({
    admin_id: adminId,
    action,
    entity_type: "order",
    entity_id: entityId,
    details,
  });
}

export async function updateOrderStatusAction(
  _prev: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  await requireAdmin();
  const orderId = String(formData.get("orderId") ?? "");
  const status = String(formData.get("status") ?? "") as OrderStatus;
  const note = String(formData.get("note") ?? "").trim();

  if (!orderId || !ORDER_STATUS_FLOW.includes(status)) {
    return { error: "Invalid status." };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const patch: Record<string, unknown> = { status };
  const now = new Date().toISOString();
  if (status === "dispatched") patch.dispatched_at = now;
  if (status === "delivered") patch.delivered_at = now;
  if (status === "cancelled") patch.cancelled_at = now;
  if (status === "refunded") patch.payment_status = "refunded";

  const { error } = await supabase.from("orders").update(patch).eq("id", orderId);
  if (error) return { error: error.message };

  await supabase.from("order_status_history").insert({
    order_id: orderId,
    status,
    note: note || null,
    changed_by: user?.id ?? null,
  });
  await logActivity(supabase, user?.id, "order.status_changed", orderId, { status });

  // Notify the customer of relevant status changes (best-effort).
  if (NOTIFY_STATUSES.includes(status)) {
    const { data: ord } = await supabase
      .from("orders")
      .select("order_number, customer_email, tracking_number, carrier")
      .eq("id", orderId)
      .maybeSingle();
    if (ord?.customer_email) {
      const email = orderStatusEmail({
        orderNumber: ord.order_number,
        statusLabel: statusLabel(status),
        note: note || null,
        trackingNumber: ord.tracking_number,
        carrier: ord.carrier,
        orderUrl: `${publicEnv.siteUrl}/account/orders`,
      });
      await sendEmail({ to: ord.customer_email, ...email });
    }
  }

  revalidatePath(`/admin/orders/${orderId}`);
  revalidatePath("/admin/orders");
  return { ok: true, message: `Status updated to ${status.replace(/_/g, " ")}.` };
}

export async function updateTrackingAction(
  _prev: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  await requireAdmin();
  const orderId = String(formData.get("orderId") ?? "");
  const trackingNumber = String(formData.get("tracking_number") ?? "").trim();
  const carrier = String(formData.get("carrier") ?? "").trim();
  if (!orderId) return { error: "Missing order." };

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { error } = await supabase
    .from("orders")
    .update({
      tracking_number: trackingNumber || null,
      carrier: carrier || null,
    })
    .eq("id", orderId);
  if (error) return { error: error.message };

  await logActivity(supabase, user?.id, "order.tracking_updated", orderId, {
    trackingNumber,
    carrier,
  });
  revalidatePath(`/admin/orders/${orderId}`);
  return { ok: true, message: "Tracking details saved." };
}

export async function updateOrderNotesAction(
  _prev: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  await requireAdmin();
  const orderId = String(formData.get("orderId") ?? "");
  const notes = String(formData.get("internal_notes") ?? "");
  if (!orderId) return { error: "Missing order." };

  const supabase = await createClient();
  const { error } = await supabase
    .from("orders")
    .update({ internal_notes: notes || null })
    .eq("id", orderId);
  if (error) return { error: error.message };

  revalidatePath(`/admin/orders/${orderId}`);
  return { ok: true, message: "Notes saved." };
}
