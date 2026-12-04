import { cn } from "@/lib/utils";
import {
  statusMeta,
  typeMeta,
  type EnquiryStatus,
  type EnquiryType,
} from "@/lib/data";
import { orderStatusMeta, type OrderStatus } from "@/lib/order-status";

const badgeBase =
  "inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap";

export function StatusBadge({
  status,
  className,
}: {
  status: EnquiryStatus;
  className?: string;
}) {
  const meta = statusMeta[status];

  return (
    <span className={cn(badgeBase, meta.className, className)}>{meta.label}</span>
  );
}

export function TypeBadge({
  type,
  className,
}: {
  type: EnquiryType;
  className?: string;
}) {
  const meta = typeMeta[type];

  return (
    <span className={cn(badgeBase, meta.className, className)}>{meta.label}</span>
  );
}

/**
 * Order stage pill (Message Received → Order Dispatched).
 *
 * Orders reuse `enquiries.status`, but the shop thinks in these four stages, so
 * Admin → Orders and the enquiries row both show the order wording.
 */
export function OrderStatusBadge({
  status,
  className,
}: {
  status: OrderStatus;
  className?: string;
}) {
  const meta = orderStatusMeta[status];

  return (
    <span className={cn(badgeBase, meta.className, className)}>{meta.label}</span>
  );
}
