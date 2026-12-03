import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

/**
 * Reusable card surface.
 * Base: rounded corners, subtle border, white background, soft shadow.
 * Extend it with `className` for padding tweaks, hover effects or layout.
 */
export function Card({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-navy/5 bg-white p-6 shadow-sm",
        className,
      )}
      {...props}
    />
  );
}
