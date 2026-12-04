import Image from "next/image";
import Link from "next/link";
import { MapPin, Sparkles } from "lucide-react";
import { BrandMark } from "@/components/brand/BrandMark";
import { cn } from "@/lib/utils";

const DIRECTIONS_URL =
  "https://www.google.com/maps/search/?api=1&query=FreshFold+Laundry+Stoke-on-Trent";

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

export function Hero() {
  return (
    <section className="bg-bg">
      <div className="mx-auto grid w-full max-w-6xl items-center gap-10 px-4 py-12 sm:px-6 lg:grid-cols-[minmax(0,0.82fr)_minmax(0,1.18fr)] lg:gap-14 lg:py-16">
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
            <Link href="/pricing" className={cn(primaryCta, "sm:flex-1 lg:flex-none")}>
              View Prices
            </Link>
            <a
              href={DIRECTIONS_URL}
              target="_blank"
              rel="noopener noreferrer"
              className={cn(secondaryCta, "sm:flex-1 lg:flex-none")}
            >
              <MapPin className="h-5 w-5" aria-hidden="true" />
              Get Directions
            </a>
          </div>
        </div>

        {/* Right: shop poster, no frame — just the photo with soft corners.
            Full column width, so its right edge lands exactly on the page's
            content line (the same line the navbar button ends on). */}
        <div className="relative w-full">
          <Image
            src="/hero-shop.jpg"
            alt="Fresh Fold Stoke – premium laundry and cleaning services, with freshly folded towels ready for collection"
            width={1672}
            height={941}
            priority
            sizes="(min-width: 1024px) 620px, 100vw"
            className="h-auto w-full rounded-3xl shadow-lg shadow-navy/10"
          />

          {/* Floating badge */}
          <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-white px-5 py-2 text-sm font-semibold text-navy shadow-lg ring-1 ring-navy/5 sm:bottom-5 sm:left-auto sm:right-5 sm:translate-x-0 lg:bottom-6 lg:right-6">
            Same-day service available
          </div>
        </div>
      </div>
    </section>
  );
}
