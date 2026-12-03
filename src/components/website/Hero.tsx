import Link from "next/link";
import { MapPin, Sparkles } from "lucide-react";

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
      <div className="mx-auto grid w-full max-w-6xl items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:py-24">
        {/* Left: copy + CTAs */}
        <div className="text-center lg:text-left">
          <span className="inline-flex items-center gap-2 rounded-full bg-sage/15 px-4 py-1.5 text-sm font-semibold text-sage-dark">
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            Stoke-on-Trent&apos;s trusted laundry
          </span>

          <h1 className="mt-6 text-4xl font-extrabold leading-[1.1] tracking-tight text-navy sm:text-5xl lg:text-6xl">
            Fresh Laundry.
            <br />
            Made Simple.
          </h1>

          <p className="mx-auto mt-6 max-w-xl text-lg leading-relaxed text-navy/70 lg:mx-0">
            A cleaner, smarter and more convenient laundry experience in
            Stoke-on-Trent.
          </p>

          <div className="mt-9 flex flex-col items-stretch gap-3 sm:flex-row sm:items-center sm:justify-center lg:justify-start">
            <Link href="/pricing" className={primaryCta}>
              View Prices
            </Link>
            <a
              href={DIRECTIONS_URL}
              target="_blank"
              rel="noopener noreferrer"
              className={secondaryCta}
            >
              <MapPin className="h-5 w-5" aria-hidden="true" />
              Get Directions
            </a>
          </div>
        </div>

        {/* Right: premium placeholder (replace with a real shop photo later) */}
        <div className="relative mx-auto w-full max-w-lg lg:max-w-none">
          <div className="relative flex aspect-[4/3] w-full items-center justify-center overflow-hidden rounded-[2rem] bg-gradient-to-br from-navy via-navy-light to-teal shadow-2xl">
            {/* Decorative glows */}
            <div className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full bg-white/10 blur-2xl" />
            <div className="pointer-events-none absolute -bottom-16 -left-10 h-56 w-56 rounded-full bg-teal/30 blur-3xl" />

            <div className="relative z-10 flex flex-col items-center gap-3 px-6 text-center text-white">
              <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/15 backdrop-blur">
                <Sparkles className="h-8 w-8" aria-hidden="true" />
              </span>
              <p className="text-base font-semibold">Shop photo coming soon</p>
              <p className="max-w-[16rem] text-sm text-white/70">
                This space is reserved for a real photo of our Stoke-on-Trent
                shop.
              </p>
            </div>
          </div>

          {/* Floating badge */}
          <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-white px-5 py-2 text-sm font-semibold text-navy shadow-lg ring-1 ring-navy/5 lg:left-auto lg:right-8 lg:translate-x-0">
            Same-day service available
          </div>
        </div>
      </div>
    </section>
  );
}
