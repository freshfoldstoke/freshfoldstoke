import { cn } from "@/lib/utils";
import {
  statusMeta,
  typeMeta,
  type EnquiryStatus,
  type EnquiryType,
} from "@/lib/admin-data";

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
