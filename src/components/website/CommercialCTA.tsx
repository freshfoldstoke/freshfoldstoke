import Link from "next/link";
import { ArrowRight, Building2 } from "lucide-react";

const cta =
  "inline-flex h-12 items-center justify-center gap-2 rounded-full bg-teal px-7 " +
  "text-base font-semibold tracking-wide text-white shadow-lg shadow-teal/25 " +
  "transition-all duration-200 ease-out will-change-transform active:scale-[0.98] " +
  "hover:-translate-y-0.5 hover:bg-teal-dark hover:shadow-xl hover:shadow-teal/40 " +
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal " +
  "focus-visible:ring-offset-2 focus-visible:ring-offset-navy";

/**
 * Section 8 - Commercial Laundry banner.
 * Deep navy band with a strong heading, supporting copy and a single CTA.
 */
export function CommercialCTA() {
  return (
    <section data-ff-band="commercial-banner" className="relative overflow-hidden bg-navy text-white">
      {/* Soft brand glows (decorative) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-teal/20 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-sage/10 blur-3xl"
      />

      <div className="relative mx-auto flex w-full max-w-6xl flex-col items-start gap-8 px-4 py-16 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:py-20">
        <div className="max-w-2xl">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 text-sm font-semibold text-teal">
            <Building2 className="h-4 w-4" aria-hidden="true" />
            Commercial Laundry
          </span>

          <h2 className="mt-5 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            Your Business. Our Laundry Solutions.
          </h2>

          <p className="mt-4 max-w-xl text-base leading-relaxed text-white/70 sm:text-lg">
            We provide reliable commercial laundry services for Airbnb hosts,
            hotels, restaurants, salons, and more.
          </p>
        </div>

        <div className="shrink-0">
          <Link href="/commercial#commercial-quote" className={cta}>
            Request a Quote
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
