import { ORDER_STATUS_META, statusLabel, type OrderStatus } from "@/lib/orders";
import { cn } from "@/lib/utils";

/**
 * Order-status pill. Keeps the semantic tone mapping from lib/orders but
 * renders it in brand tokens (sage/beige/brown) so badges sit quietly in the
 * botanical-editorial palette.
 */
const TONE_CLASSES: Record<
  (typeof ORDER_STATUS_META)[OrderStatus]["tone"],
  string
> = {
  neutral: "bg-line/60 text-muted",
  amber: "bg-beige text-brown",
  green: "bg-sage/15 text-sage-dark",
  blue: "bg-sage-light/20 text-forest",
  red: "bg-brown/10 text-brown",
};

export function StatusBadge({ status }: { status: OrderStatus }) {
  const tone = ORDER_STATUS_META[status]?.tone ?? "neutral";
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium",
        TONE_CLASSES[tone],
      )}
    >
      <span
        aria-hidden="true"
        className="h-1.5 w-1.5 shrink-0 rounded-full bg-current opacity-60"
      />
      {statusLabel(status)}
    </span>
  );
}
