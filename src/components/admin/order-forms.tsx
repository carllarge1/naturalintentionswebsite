"use client";

import { useActionState } from "react";
import { Input, Textarea, Label } from "@/components/ui/input";
import { SubmitButton, FormAlert } from "@/components/auth/form-bits";
import {
  updateOrderStatusAction,
  updateTrackingAction,
  updateOrderNotesAction,
  type AdminActionState,
} from "@/lib/actions/admin-orders";
import { ORDER_STATUS_FLOW, statusLabel, type OrderStatus } from "@/lib/orders";

const initial: AdminActionState = {};

export function StatusForm({
  orderId,
  current,
}: {
  orderId: string;
  current: OrderStatus;
}) {
  const [state, action] = useActionState(updateOrderStatusAction, initial);
  return (
    <form action={action} className="space-y-3">
      {state.error && <FormAlert tone="error">{state.error}</FormAlert>}
      {state.ok && state.message && <FormAlert tone="success">{state.message}</FormAlert>}
      <input type="hidden" name="orderId" value={orderId} />
      <div>
        <Label htmlFor="status">Order status</Label>
        <select
          id="status"
          name="status"
          defaultValue={current}
          className="h-11 w-full rounded-lg border border-line bg-surface px-3 text-sm shadow-sm focus:border-sage focus:outline-none focus:ring-2 focus:ring-sage/30"
        >
          {ORDER_STATUS_FLOW.map((s) => (
            <option key={s} value={s}>
              {statusLabel(s)}
            </option>
          ))}
        </select>
      </div>
      <div>
        <Label htmlFor="note">Note (optional, saved to history)</Label>
        <Input id="note" name="note" placeholder="e.g. Packed and ready" />
      </div>
      <SubmitButton>Update status</SubmitButton>
    </form>
  );
}

export function TrackingForm({
  orderId,
  trackingNumber,
  carrier,
}: {
  orderId: string;
  trackingNumber: string;
  carrier: string;
}) {
  const [state, action] = useActionState(updateTrackingAction, initial);
  return (
    <form action={action} className="space-y-3">
      {state.error && <FormAlert tone="error">{state.error}</FormAlert>}
      {state.ok && state.message && <FormAlert tone="success">{state.message}</FormAlert>}
      <input type="hidden" name="orderId" value={orderId} />
      <div>
        <Label htmlFor="tracking_number">Tracking number</Label>
        <Input id="tracking_number" name="tracking_number" defaultValue={trackingNumber} />
      </div>
      <div>
        <Label htmlFor="carrier">Carrier</Label>
        <Input id="carrier" name="carrier" defaultValue={carrier} placeholder="e.g. Australia Post" />
      </div>
      <SubmitButton>Save tracking</SubmitButton>
    </form>
  );
}

export function NotesForm({
  orderId,
  notes,
}: {
  orderId: string;
  notes: string;
}) {
  const [state, action] = useActionState(updateOrderNotesAction, initial);
  return (
    <form action={action} className="space-y-3">
      {state.error && <FormAlert tone="error">{state.error}</FormAlert>}
      {state.ok && state.message && <FormAlert tone="success">{state.message}</FormAlert>}
      <input type="hidden" name="orderId" value={orderId} />
      <Textarea name="internal_notes" defaultValue={notes} placeholder="Private notes (not shown to the customer)" />
      <SubmitButton>Save notes</SubmitButton>
    </form>
  );
}
