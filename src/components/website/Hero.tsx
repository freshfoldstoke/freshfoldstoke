import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import { MapPin, Sparkles } from "lucide-react";
import { BrandMark } from "@/components/brand/BrandMark";
import { containerRail } from "@/lib/layout";
import { getSiteSettings } from "@/lib/queries";
import { site } from "@/lib/site";
import { cn } from "@/lib/utils";

const primaryCta =
  "inline-flex h-12 items-center justify-center gap-2 rounded-full bg-teal px-8 " +
  "text-lg font-semibold tracking-wide text-white shadow-lg shadow-teal/30 " +
  "transition-all duration-200 ease-out will-change-transform active:scale-[0.98] " +
  "hover:-translate-y-0.5 hover:bg-teal-dark hover:shadow-xl hover:shadow-teal/40 " +
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal " +
  "focus-visible:ring-offset-2 focus-visible:ring-offset-bg";

const secondaryCta =
  "inline-flex h-12 items-center justify-center gap-2 rounded-full bg-navy px-8 " +
  "text-lg font-semibold tracking-wide text-white shadow-lg shadow-navy/20 " +
  "transition-all duration-200 ease-out will-change-transform active:scale-[0.98] " +
  "hover:-translate-y-0.5 hover:bg-navy-light hover:shadow-xl hover:shadow-navy/30 " +
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy " +
  "focus-visible:ring-offset-2 focus-visible:ring-offset-bg";

/**
 * Decoration layer for the hero.
 *
 * Rising bubbles and soft leaves painted with plain CSS — the layer is hidden
 * (`display: none`) unless Admin → Web Decoration is set to Current (the Modern
 * look puts `public/BG.png` here instead), so the default White website does not
 * change at all. Timings are deliberately mismatched so the bubbles never pulse
 * in unison; `prefers-reduced-motion` holds them still.
 */
const heroBubbles = [
  { position: "left-[6%] top-[16%]", size: "20px", duration: "16s", delay: "0s" },
  { position: "left-[24%] top-[68%]", size: "11px", duration: "13s", delay: "1.4s" },
  { position: "left-[42%] top-[10%]", size: "15px", duration: "18s", delay: "0.8s" },
  { position: "right-[16%] top-[72%]", size: "22px", duration: "15s", delay: "2.2s" },
  { position: "right-[7%] top-[20%]", size: "13px", duration: "17s", delay: "3s" },
  { position: "right-[34%] bottom-[6%]", size: "17px", duration: "14s", delay: "1.1s" },
];

/** Soft green leaves tucked into the hero corners (same opt-in decoration). */
const heroLeaves = [
  { position: "-right-10 -top-14", size: "160px", rotate: "26deg" },
  { position: "-left-12 -bottom-20", size: "200px", rotate: "-18deg" },
  {
    position: "-right-10 bottom-[14%] hidden lg:block",
    size: "110px",
    rotate: "64deg",
  },
];

export async function Hero() {
  const settings = await getSiteSettings();
  // Business details come from the `site_settings` table (Admin → Settings).
  const directionsUrl = settings.directions_url?.trim() || site.directionsUrl;

  return (
    <section className="bg-bg" data-ff-band="hero">
      {/* Decoration layer (bubbles + leaves) — CSS hides it unless Admin → Web
          Decoration is set to Current. */}
      <div aria-hidden="true" className="ff-hero-atmosphere">
        {heroLeaves.map((leaf) => (
          <span
            key={leaf.position}
            className={cn("ff-deco-leaf", leaf.position)}
            style={
              {
                "--ff-leaf-size": leaf.size,
                "--ff-leaf-rotate": leaf.rotate,
              } as CSSProperties
            }
          />
        ))}

        {heroBubbles.map((bubble) => (
          <span
            key={bubble.position}
            className={cn("ff-deco-bubble", bubble.position)}
            style={
              {
                "--ff-deco-size": bubble.size,
                "--ff-deco-duration": bubble.duration,
                "--ff-deco-delay": bubble.delay,
              } as CSSProperties
            }
          />
        ))}
      </div>
      {/* Same rail as the navbar: the poster's right edge and the navbar's
          teal Get Directions button both terminate on this exact box edge. */}
      <div
        className={cn(
          containerRail,
          "grid items-center gap-10 py-12 lg:grid-cols-[minmax(0,0.82fr)_minmax(0,1.18fr)] lg:gap-14 lg:py-16",
        )}
      >
        {/* Left: logo, then copy + CTAs */}
        <div className="text-center lg:text-left">
          {/* Full cut-out logo, shown whole — sits under the navbar rule and
              above the trust pill, with water bubbles rising around it */}
          <div className="flex justify-center lg:justify-start">
            <BrandMark
              variant="lockup"
              size="lg"
              priority
              bubbles
              className="h-20 sm:h-24 lg:h-28"
            />
          </div>

          <span className="mt-6 inline-flex items-center gap-2 rounded-full bg-sage/15 px-4 py-1.5 text-sm font-semibold text-sage-dark">
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            Stoke-on-Trent&apos;s trusted laundry
          </span>

          <h1 className="mt-5 text-4xl font-extrabold leading-[1.08] tracking-tight text-navy sm:text-5xl lg:text-[3.25rem]">
            Fresh Laundry.
            <br />
            Made Simple.
          </h1>

          <p className="mx-auto mt-5 max-w-xl text-lg leading-relaxed text-navy/70 lg:mx-0">
            A cleaner, smarter and more convenient laundry experience in
            Stoke-on-Trent.
          </p>

          {/* Below `lg` the buttons share the row edge-to-edge, so the last
              button's right edge sits on the same vertical line as the poster
              (and as the navbar's Get Directions button once the layout splits
              into two columns). */}
          <div className="mt-8 flex flex-col items-stretch gap-3 sm:flex-row sm:items-center lg:justify-start">
            <Link
              href="/pricing"
              data-ff-cta="primary"
              className={cn(primaryCta, "sm:flex-1 lg:flex-none")}
            >
              View Prices
            </Link>
            <a
              href={directionsUrl}
              target="_blank"
              rel="noopener noreferrer"
              data-ff-cta="secondary"
              className={cn(secondaryCta, "sm:flex-1 lg:flex-none")}
            >
              <MapPin className="h-5 w-5" aria-hidden="true" />
              Get Directions
            </a>
          </div>
        </div>

        {/* Right: shop poster. Full column width so its right edge lands on the
            rail; the hairline border makes that edge legible against the pale
            page instead of letting a light photo fade out. Border is inside the
            box-model, so the visible line stays exactly on the rail. */}
        <div className="relative w-full">
          <div className="overflow-hidden rounded-3xl border border-navy/10 bg-white shadow-lg shadow-navy/10">
            <Image
              src="/hero-shop.jpg"
              alt="Fresh Fold Stoke – premium laundry and cleaning services, with freshly folded towels ready for collection"
              width={1672}
              height={941}
              priority
              sizes="(min-width: 1024px) 620px, 100vw"
              className="h-auto w-full"
            />
          </div>

          {/* Floating badge */}
          <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-white px-5 py-2 text-sm font-semibold text-navy shadow-lg ring-1 ring-navy/5 sm:bottom-5 sm:left-auto sm:right-5 sm:translate-x-0 lg:bottom-6 lg:right-6">
            Same-day service available
          </div>
        </div>
      </div>
    </section>
  );
}
