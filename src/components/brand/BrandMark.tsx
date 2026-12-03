import Image from "next/image";
import { cn } from "@/lib/utils";

type BrandMarkTone = "light" | "dark";

/**
 * `mascot` = the washing-machine sticker shown next to a live text wordmark.
 * `lockup` = the full bubble + FRESH FOLD artwork, used on its own where there
 * is room for it (footer), because the lettering is baked into the artwork.
 */
type BrandMarkVariant = "mascot" | "lockup";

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
  variant?: BrandMarkVariant;
  className?: string;
}

const markSources = {
  mascot: { src: "/logo-mark.png", width: 156, height: 240, alt: "" },
  lockup: { src: "/logo-full.png", width: 480, height: 352, alt: "Fresh Fold Stoke" },
};

/** Height of the sticker itself — width follows the artwork's own ratio. */
const markHeight = {
  mascot: { sm: "h-11", md: "h-14" },
  lockup: { sm: "h-16", md: "h-20" },
};

const wordmarkSize = {
  sm: "text-base",
  md: "text-xl",
};

/**
 * Sticker treatment: no tile, no ring, just the cut-out artwork applied a
 * couple of degrees off straight with a soft shadow, so it reads as something
 * pressed onto the surface rather than a picture in a frame.
 */
const stickerTilt = "-rotate-6";

const stickerShadow = {
  light: "drop-shadow-[0_5px_9px_rgba(15,34,51,0.25)]",
  dark: "drop-shadow-[0_6px_12px_rgba(0,0,0,0.45)]",
};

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
  className,
}: BrandMarkProps) {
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
        stickerTilt,
        stickerShadow[tone],
        variant === "lockup" && className,
      )}
    />
  );

  if (variant === "lockup") {
    return sticker;
  }

  return (
    <span className={cn("flex items-center gap-2.5", className)}>
      {sticker}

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
