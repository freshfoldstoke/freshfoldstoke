import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

type StatsAccent = "teal" | "navy" | "sage" | "amber";

const accentStyles: Record<StatsAccent, { tile: string; icon: string }> = {
  teal: { tile: "bg-teal/10", icon: "text-teal" },
  navy: { tile: "bg-navy/10", icon: "text-navy" },
  sage: { tile: "bg-sage/15", icon: "text-sage-dark" },
  amber: { tile: "bg-amber-100", icon: "text-amber-600" },
};

export interface StatsCardProps {
  label: string;
  value: string | number;
  icon: LucideIcon;
  /** Small supporting line under the number. */
  hint?: string;
  accent?: StatsAccent;
  className?: string;
}

/**
 * Dashboard statistic card: label, big value, coloured icon tile and hint.
 */
export function StatsCard({
  label,
  value,
  icon: Icon,
  hint,
  accent = "teal",
  className,
}: StatsCardProps) {
  const styles = accentStyles[accent];

  return (
    <div
      className={cn(
        "rounded-2xl border border-navy/5 bg-white p-5 shadow-sm transition-shadow hover:shadow-md",
        className,
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-navy/45">
            {label}
          </p>
          <p className="mt-3 text-3xl font-extrabold leading-none tracking-tight text-navy">
            {value}
          </p>
        </div>

        <span
          className={cn(
            "flex h-11 w-11 shrink-0 items-center justify-center rounded-xl",
            styles.tile,
          )}
        >
          <Icon className={cn("h-5 w-5", styles.icon)} aria-hidden="true" />
        </span>
      </div>

      {hint ? <p className="mt-3 text-xs text-navy/50">{hint}</p> : null}
    </div>
  );
}
