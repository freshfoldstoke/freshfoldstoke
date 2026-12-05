import type { Metadata } from "next";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { formatPrice } from "@/lib/data";
import { getPricing } from "@/lib/queries";
import { resolvePricingIcon } from "@/lib/service-icons";

export const metadata: Metadata = {
  title: "Laundry Pricing | Fresh Fold Stoke",
  description:
    "Transparent laundry and drying prices at Fresh Fold in Stoke-on-Trent. Simple, affordable pricing with no hidden fees.",
};

/**
 * Full price list, read from the `pricing` table (Admin → Pricing).
 * `getPricing()` is cached, so this page still prerenders.
 */
export default async function PricingPage() {
  const pricing = await getPricing();

  return (
    <section data-ff-band="pricing" className="bg-bg">
      <div className="mx-auto w-full max-w-4xl px-4 py-16 sm:px-6 lg:py-24">
        <SectionHeading
          eyebrow="Pricing"
          title="Our Pricing"
          subtitle="Simple, affordable pricing with no hidden fees."
        />

        <div className="mt-12 overflow-hidden rounded-2xl border border-navy/10 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[36rem] border-collapse text-left">
              <caption className="sr-only">
                Fresh Fold laundry and drying prices
              </caption>
              <thead>
                <tr className="bg-navy text-white">
                  <th
                    scope="col"
                    className="px-6 py-4 text-sm font-semibold uppercase tracking-wide"
                  >
                    Service
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-4 text-sm font-semibold uppercase tracking-wide"
                  >
                    Capacity
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-4 text-right text-sm font-semibold uppercase tracking-wide"
                  >
                    Price
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-navy/5">
                {pricing.map((row) => {
                  const Icon = resolvePricingIcon(row.service_name);

                  return (
                    <tr
                      key={row.id}
                      className="transition-colors hover:bg-teal/5"
                    >
                      <th scope="row" className="px-6 py-4 text-left">
                        <span className="flex items-center gap-3 text-sm font-semibold text-navy">
                          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-teal/10 text-teal">
                            <Icon className="h-4 w-4" aria-hidden="true" />
                          </span>
                          {row.service_name}
                        </span>
                      </th>
                      <td className="px-6 py-4 text-sm text-navy/70">
                        {row.capacity ?? "—"}
                      </td>
                      <td className="px-6 py-4 text-right text-sm font-bold text-navy">
                        {formatPrice(row.price_pence)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        <p className="mt-6 rounded-xl border border-teal/20 bg-teal/5 px-4 py-3 text-center text-sm text-navy/70">
          Prices showing £TBC are being confirmed — just ask in-store and we
          will be happy to help.
        </p>
      </div>
    </section>
  );
}
