import type { Metadata } from "next";
import { Suspense } from "react";
import { Info, Tags } from "lucide-react";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { formatPrice } from "@/lib/data";
import { getAdminPricing } from "@/lib/queries";

export const metadata: Metadata = {
  title: "Pricing | Fresh Fold Admin",
};

export default function AdminPricingPage() {
  return (
    <>
      <AdminPageHeader
        eyebrow="Content"
        title="Pricing"
        description="The price list shown on the public pricing page. Rows without a confirmed price display as £TBC on the website."
      />

      <Suspense fallback={<PricingSkeleton />}>
        <PricingContent />
      </Suspense>
    </>
  );
}

async function PricingContent() {
  const { rows, source } = await getAdminPricing();
  const confirmed = rows.filter((row) => row.price_pence !== null).length;

  return (
    <>
      {source === "sample" ? (
        <div className="mb-5 flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3">
          <Info
            className="mt-0.5 h-4 w-4 shrink-0 text-amber-600"
            aria-hidden="true"
          />
          <p className="text-sm leading-relaxed text-navy/70">
            <span className="font-semibold text-navy">Showing sample rows.</span>{" "}
            Supabase is not configured or unreachable, so this is the fallback
            price list from{" "}
            <code className="rounded bg-white px-1.5 py-0.5 text-xs text-navy/70">
              src/lib/data.ts
            </code>
            .
          </p>
        </div>
      ) : null}

      <div className="overflow-hidden rounded-2xl border border-navy/5 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-navy/5 px-5 py-4">
          <div>
            <h2 className="text-base font-bold tracking-tight text-navy">
              Price List
            </h2>
            <p className="mt-0.5 text-xs text-navy/50">
              {rows.length} rows · {confirmed} with a confirmed price
            </p>
          </div>

          <button
            type="button"
            disabled
            className="inline-flex h-9 items-center justify-center gap-2 rounded-full border border-navy/15 px-4 text-xs font-semibold text-navy/40"
          >
            <Tags className="h-3.5 w-3.5" aria-hidden="true" />
            Add price
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[44rem] border-collapse text-left">
            <caption className="sr-only">
              Laundry services and their prices
            </caption>
            <thead>
              <tr className="bg-navy/[0.03] text-[11px] font-semibold uppercase tracking-[0.12em] text-navy/45">
                <th scope="col" className="px-5 py-3">
                  Service
                </th>
                <th scope="col" className="px-5 py-3">
                  Capacity
                </th>
                <th scope="col" className="px-5 py-3">
                  Price
                </th>
                <th scope="col" className="px-5 py-3">
                  Visibility
                </th>
                <th scope="col" className="px-5 py-3 text-right">
                  Action
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-navy/5">
              {rows.map((row) => (
                <tr key={row.id} className="transition-colors hover:bg-navy/[0.02]">
                  <th
                    scope="row"
                    className="px-5 py-4 text-left text-sm font-semibold text-navy"
                  >
                    {row.service_name}
                  </th>
                  <td className="px-5 py-4 text-sm text-navy/70">
                    {row.capacity ?? "—"}
                  </td>
                  <td className="px-5 py-4 text-sm font-bold text-navy">
                    {formatPrice(row.price_pence)}
                  </td>
                  <td className="px-5 py-4">
                    <span
                      className={
                        row.is_active
                          ? "inline-flex items-center rounded-full bg-sage/15 px-2.5 py-1 text-xs font-semibold text-sage-dark"
                          : "inline-flex items-center rounded-full bg-navy/5 px-2.5 py-1 text-xs font-semibold text-navy/55"
                      }
                    >
                      {row.is_active ? "Published" : "Hidden"}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-right">
                    <button
                      type="button"
                      disabled
                      aria-label={`Edit ${row.service_name} (${row.capacity ?? "no capacity"}) — coming soon`}
                      className="inline-flex items-center rounded-full border border-navy/10 px-3 py-1.5 text-xs font-semibold text-navy/35"
                    >
                      Edit
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <p className="mt-4 text-xs text-navy/40">
        These rows feed the public pricing page and the pricing preview on the
        home page. Editing will be enabled in the next phase.
      </p>
    </>
  );
}

/** Suspense fallback while the price list loads. */
function PricingSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading price list"
      className="h-96 animate-pulse rounded-2xl border border-navy/5 bg-white shadow-sm"
    />
  );
}
