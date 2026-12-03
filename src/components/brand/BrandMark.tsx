import Image from "next/image";
import { cn } from "@/lib/utils";

type BrandMarkTone = "light" | "dark";

interface BrandMarkProps {
  /**
   * `light` = navy wordmark for light surfaces (site header, footer columns).
   * `dark`  = white wordmark for the navy admin sidebar.
   */
  tone?: BrandMarkTone;
  /** Optional line under the wordmark, e.g. "Admin panel". */
  subtitle?: string;
  /** `md` for the site header, `sm` for tight spaces such as the admin sidebar. */
  size?: "sm" | "md";
  /** Set on the header mark so Next.js preloads it with the first paint. */
  priority?: boolean;
  className?: string;
}

const tileSize: Record<NonNullable<BrandMarkProps["size"]>, string> = {
  sm: "h-10 w-10 rounded-xl",
  md: "h-11 w-11 rounded-2xl",
};

const wordmarkSize: Record<NonNullable<BrandMarkProps["size"]>, string> = {
  sm: "text-base",
  md: "text-lg",
};

/**
 * Brand lock-up: the Fresh Fold mascot mark plus the wordmark.
 *
 * The mark is a square crop of the mascot (/logo-mark.png) so it stays legible
 * down to 40px; the wordmark is real text rather than baked into an image.
 */
export function BrandMark({
  tone = "light",
  subtitle,
  size = "md",
  priority = false,
  className,
}: BrandMarkProps) {
  return (
    <span className={cn("flex items-center gap-2.5", className)}>
      <span
        className={cn(
          "relative shrink-0 overflow-hidden ring-1",
          tileSize[size],
          tone === "dark"
            ? "bg-white/95 ring-white/20"
            : "bg-white ring-navy/10 shadow-sm",
        )}
      >
        <Image
          src="/logo-mark.png"
          alt=""
          width={320}
          height={320}
          priority={priority}
          className="h-full w-full object-cover"
        />
      </span>

      <span className="min-w-0 leading-tight">
        <span
          className={cn(
            "block font-bold tracking-tight",
            wordmarkSize[size],
            tone === "dark" ? "text-white" : "text-navy",
          )}
        >
          Fresh Fold<span className="text-teal">.</span>
        </span>

        {subtitle ? (
          <span className="mt-0.5 block text-[10px] font-semibold uppercase tracking-[0.2em] text-white/45">
            {subtitle}
          </span>
        ) : null}
      </span>
    </span>
  );
}
