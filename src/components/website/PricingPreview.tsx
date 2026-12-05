import Link from "next/link";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Card } from "@/components/ui/Card";
import { formatPrice } from "@/lib/data";
import { getPricing } from "@/lib/queries";
import { resolvePricingIcon } from "@/lib/service-icons";

const cardCta =
  "inline-flex h-10 w-full items-center justify-center gap-2 rounded-full bg-teal px-5 " +
  "text-sm font-semibold tracking-wide text-white shadow-lg shadow-teal/30 " +
  "transition-all duration-200 ease-out will-change-transform active:scale-[0.98] " +
  "hover:-translate-y-0.5 hover:bg-teal-dark hover:shadow-xl hover:shadow-teal/40 " +
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal " +
  "focus-visible:ring-offset-2 focus-visible:ring-offset-bg";

/**
 * Section 6 - Pricing Preview.
 *
 * The first four rows of the price list (Admin → Pricing) as cards, linking to
 * the full pricing page. A row without a confirmed price renders as £TBC.
 */
export async function PricingPreview() {
  const pricing = await getPricing();
  const featured = pricing.slice(0, 4);

  if (featured.length === 0) return null;

  return (
    <section data-ff-band="pricing" className="bg-bg">
      <div className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 lg:py-24">
        <SectionHeading
          eyebrow="Pricing"
          title="Transparent Pricing"
          subtitle="Simple, affordable pricing with no hidden fees."
        />

        <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {featured.map((row) => {
            const Icon = resolvePricingIcon(row.service_name);

            return (
              <Card
                key={row.id}
                className="flex h-full flex-col items-center text-center transition-all duration-200 ease-out hover:-translate-y-1 hover:shadow-lg"
              >
                <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-teal/10 text-teal">
                  <Icon className="h-6 w-6" aria-hidden="true" />
                </span>

                <h3 className="mt-5 text-lg font-bold text-navy">
                  {row.service_name}
                </h3>

                <p className="mt-3 text-3xl font-extrabold tracking-tight text-navy">
                  {formatPrice(row.price_pence)}
                </p>
                <p className="mt-1 text-xs font-medium uppercase tracking-wide text-navy/50">
                  {row.capacity ?? "per cycle"}
                </p>

                <div className="mt-auto w-full pt-6">
                  <Link href="/pricing" className={cardCta}>
                    View Full Pricing
                  </Link>
                </div>
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
}
