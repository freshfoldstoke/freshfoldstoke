import type { CSSProperties } from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";

type BrandMarkTone = "light" | "dark";

/**
 * `mascot`   = the washing-machine sticker shown next to a live text wordmark.
 * `lockup`   = the full bubble + FRESH FOLD artwork, shown whole where there is
 *              room for it (hero, footer) because the lettering is baked in.
 * `wordmark` = the "Fresh Fold." text on its own (site header).
 */
type BrandMarkVariant = "mascot" | "lockup" | "wordmark";

interface BrandMarkProps {
  /**
   * `light` = navy wordmark for light surfaces (site header, footer columns).
   * `dark`  = white wordmark for the navy admin sidebar.
   */
  tone?: BrandMarkTone;
  /** Optional line under the wordmark, e.g. "Admin panel". */
  subtitle?: string;
  /** `lg` for the hero lock-up, `md` for the site header, `sm` for the admin sidebar. */
  size?: "sm" | "md" | "lg";
  /** Set on the hero lock-up so Next.js preloads it with the first paint. */
  priority?: boolean;
  variant?: BrandMarkVariant;
  /** Adds the rising water bubbles around the `lockup` artwork (hero only). */
  bubbles?: boolean;
  className?: string;
}

const markSources = {
  mascot: { src: "/logo-mark.png", width: 156, height: 240, alt: "" },
  lockup: { src: "/logo-full.png", width: 480, height: 352, alt: "Fresh Fold Stoke" },
};

/** Height of the sticker itself — width follows the artwork's own ratio. */
const markHeight = {
  mascot: { sm: "h-11", md: "h-12", lg: "h-14" },
  lockup: { sm: "h-16", md: "h-20", lg: "h-28" },
};

const wordmarkSize = {
  sm: "text-base",
  md: "text-xl",
  lg: "text-2xl",
};

/**
 * Sticker treatment: no tile, no ring, just the cut-out artwork with a soft
 * shadow, so it reads as something pressed onto the surface rather than a
 * picture in a frame. The mascot sits a couple of degrees off straight; the
 * full lock-up stays level so its baked-in lettering stays level too.
 */
const stickerTilt = {
  mascot: "-rotate-6",
  lockup: "rotate-0",
};

const stickerShadow = {
  light: "drop-shadow-[0_5px_9px_rgba(15,34,51,0.25)]",
  dark: "drop-shadow-[0_6px_12px_rgba(0,0,0,0.45)]",
};

/**
 * Bubble halo for the lock-up. Every dot sits just outside the artwork's box
 * (or under its bottom edge), so the FRESH FOLD lettering is never covered.
 * A mix of brand blue and the logo's own warm yellow-white keeps the halo
 * visible against the pale page background; durations and delays are
 * deliberately mismatched so they never pulse in unison — see `.ff-bubble`,
 * `.ff-bubble-gold` and `ff-bubble-rise` in globals.css.
 */
const lockupBubbles = [
  { position: "-left-4 top-[10%] h-3 w-3", tone: "blue", duration: "6.5s", delay: "0s" },
  { position: "-left-5 top-[44%] h-2.5 w-2.5", tone: "gold", duration: "8s", delay: "1.6s" },
  { position: "-left-2 bottom-[4%] h-2 w-2", tone: "blue", duration: "5.5s", delay: "3.1s" },
  { position: "left-[10%] -bottom-2 h-2.5 w-2.5", tone: "gold", duration: "7.4s", delay: "0.4s" },
  { position: "left-[46%] -bottom-3 h-2 w-2", tone: "blue", duration: "6.2s", delay: "2.1s" },
  { position: "-right-4 top-[14%] h-3.5 w-3.5", tone: "blue", duration: "7.5s", delay: "0.9s" },
  { position: "-right-5 top-[50%] h-2.5 w-2.5", tone: "gold", duration: "6s", delay: "2.9s" },
  { position: "right-[12%] -bottom-2 h-3 w-3", tone: "blue", duration: "7s", delay: "4.2s" },
];

/**
 * Brand lock-up: the Fresh Fold mascot sticker plus the wordmark.
 *
 * Both PNGs are background-free cut-outs of the original artwork
 * (see brand/LOGO.jpg), so they can sit on any surface without a white box.
 */
export function BrandMark({
  tone = "light",
  subtitle,
  size = "md",
  priority = false,
  variant = "mascot",
  bubbles = false,
  className,
}: BrandMarkProps) {
  const wordmark = (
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
        <span
          className={cn(
            "mt-0.5 block text-[10px] font-semibold uppercase tracking-[0.2em]",
            tone === "dark" ? "text-white/45" : "text-navy/45",
          )}
        >
          {subtitle}
        </span>
      ) : null}
    </span>
  );

  if (variant === "wordmark") {
    return (
      <span className={cn("inline-flex items-center", className)}>
        {wordmark}
      </span>
    );
  }

  const source = markSources[variant];

  const sticker = (
    <Image
      src={source.src}
      alt={source.alt}
      width={source.width}
      height={source.height}
      priority={priority}
      className={cn(
        "w-auto shrink-0 select-none",
        markHeight[variant][size],
        stickerTilt[variant],
        stickerShadow[tone],
        variant === "lockup" && className,
      )}
    />
  );

  if (variant === "lockup") {
    if (!bubbles) {
      return sticker;
    }

    return (
      <span className="relative inline-flex">
        {sticker}

        {/* Decorative only: bubbles rising around the artwork */}
        <span aria-hidden="true" className="pointer-events-none absolute inset-0">
          {lockupBubbles.map((bubble) => (
            <span
              key={bubble.position}
              className={cn(
                "ff-bubble",
                bubble.tone === "gold" && "ff-bubble-gold",
                bubble.position,
              )}
              style={
                {
                  "--ff-bubble-duration": bubble.duration,
                  "--ff-bubble-delay": bubble.delay,
                } as CSSProperties
              }
            />
          ))}
        </span>
      </span>
    );
  }

  return (
    <span className={cn("flex items-center gap-2.5", className)}>
      {sticker}
      {wordmark}
    </span>
  );
}
