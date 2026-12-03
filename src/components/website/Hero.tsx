import Image from "next/image";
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

        {/* Right: shop photo */}
        <div className="relative mx-auto w-full max-w-lg lg:max-w-none">
          <div className="relative aspect-[4/3] w-full overflow-hidden rounded-3xl shadow-2xl ring-1 ring-navy/10">
            <Image
              src="/hero-shop.png"
              alt="Bright, modern interior of the Fresh Fold laundrette in Stoke-on-Trent"
              fill
              priority
              sizes="(min-width: 1024px) 33rem, (min-width: 640px) 32rem, 100vw"
              className="object-cover"
            />

            {/* Soft gradient so the floating badge stays readable */}
            <div
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-navy/45 via-navy/0 to-transparent"
              aria-hidden="true"
            />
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
