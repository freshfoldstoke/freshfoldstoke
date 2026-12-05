import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { Info } from "lucide-react";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { RevenueCalendar } from "@/components/admin/RevenueCalendar";
import { toAdminOrder } from "@/lib/data";
import { getAdminOrders } from "@/lib/queries";
import { toRevenueOrder, type RevenueOrder } from "@/lib/revenue";

export const metadata: Metadata = {
  title: "Revenue | Fresh Fold Admin",
};

export default function AdminRevenuePage() {
  return (
    <>
      <AdminPageHeader
        eyebrow="Money in"
        title="Revenue"
        description="Every order the shop has delivered, filed under the day it was marked “Order Dispatched”. Pick a date on the calendar to see that day's takings, split between general and commercial customers."
      />

      <Suspense fallback={<RevenueSkeleton />}>
        <RevenueContent />
      </Suspense>
    </>
  );
}

async function RevenueContent() {
  // Admin reads are never cached, so an order marked delivered in Admin → Orders
  // shows up here on the very next visit.
  const { rows, source } = await getAdminOrders();
  const orders = rows.map(toAdminOrder);
  const delivered = orders
    .map(toRevenueOrder)
    .filter((order): order is RevenueOrder => order !== null);

  return (
    <>
      {source === "sample" ? (
        <div className="mb-5 flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3">
          <Info
            className="mt-0.5 h-4 w-4 shrink-0 text-amber-600"
            aria-hidden="true"
          />
          <p className="text-sm leading-relaxed text-navy/70">
            <span className="font-semibold text-navy">
              No live orders available.
            </span>{" "}
            Supabase is not configured or unreachable, so the calendar has
            nothing to total yet. Revenue appears here as soon as orders can be
            read from the database.
          </p>
        </div>
      ) : null}

      <RevenueCalendar orders={delivered} />

      <p className="mt-4 text-xs leading-relaxed text-navy/40">
        {delivered.length === 0 ? (
          <>
            Nothing has been delivered yet. Open{" "}
            <Link
              href="/admin/orders"
              className="font-semibold text-teal transition-colors hover:text-teal-dark"
            >
              Orders
            </Link>{" "}
            and move an order to{" "}
            <span className="font-medium text-navy/70">Order Dispatched</span> —
            it is counted here straight away, on the day it was delivered.
          </>
        ) : (
          <>
            Only delivered orders count. Each one is filed under the day it was
            marked delivered, and moving an order back to an earlier stage
            removes it from the total. Delivery dates need{" "}
            <code className="rounded bg-navy/5 px-1.5 py-0.5 text-navy/70">
              supabase/migrations/20261205_phase2_revenue_themes.sql
            </code>{" "}
            to be run once; without it, orders fall back to the day they were
            placed.
          </>
        )}
      </p>
    </>
  );
}

/** Suspense fallback while the delivered orders load. */
function RevenueSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading revenue"
      className="grid gap-4 xl:grid-cols-[22rem_minmax(0,1fr)]"
    >
      <div className="h-[26rem] animate-pulse rounded-2xl border border-navy/5 bg-white shadow-sm" />
      <div className="h-[26rem] animate-pulse rounded-2xl border border-navy/5 bg-white shadow-sm" />
    </div>
  );
}
