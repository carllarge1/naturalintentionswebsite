import { statusBadgeClass, statusLabel, type OrderStatus } from "@/lib/orders";
import { cn } from "@/lib/utils";

export function StatusBadge({ status }: { status: OrderStatus }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium",
        statusBadgeClass(status),
      )}
    >
      {statusLabel(status)}
    </span>
  );
}
