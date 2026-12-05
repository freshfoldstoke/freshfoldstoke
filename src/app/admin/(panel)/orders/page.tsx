import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { Info } from "lucide-react";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { OrdersTable } from "@/components/admin/OrdersTable";
import { toAdminOrder } from "@/lib/data";
import { getAdminOrders } from "@/lib/queries";

export const metadata: Metadata = {
  title: "Orders | Fresh Fold Admin",
};

export default function AdminOrdersPage() {
  return (
    <>
      <AdminPageHeader
        eyebrow="Order book"
        title="Orders"
        description="Every order placed through the online form, split into general and commercial customers. Open an order to message the customer on WhatsApp in one tap."
      />

      <Suspense fallback={<OrdersSkeleton />}>
        <OrdersContent />
      </Suspense>
    </>
  );
}

async function OrdersContent() {
  const { rows, source } = await getAdminOrders();
  const orders = rows.map(toAdminOrder);

  const summary = [
    { label: "Total orders", value: orders.length },
    {
      label: "General",
      value: orders.filter((order) => order.clientType === "general").length,
    },
    {
      label: "Commercial",
      value: orders.filter((order) => order.clientType === "commercial").length,
    },
    {
      label: "Awaiting action",
      value: orders.filter((order) => order.status === "message-received").length,
    },
  ];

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
            Supabase is not configured or unreachable, so there is nothing to
            show yet. Orders will appear here as soon as the database is
            connected.
          </p>
        </div>
      ) : null}

      <div className="mb-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {summary.map(({ label, value }) => (
          <div
            key={label}
            className="rounded-2xl border border-navy/5 bg-white px-5 py-4 shadow-sm"
          >
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-navy/45">
              {label}
            </p>
            <p className="mt-2 text-2xl font-extrabold leading-none tracking-tight text-navy">
              {value}
            </p>
          </div>
        ))}
      </div>

      <OrdersTable orders={orders} />

      {orders.length === 0 ? (
        <p className="mt-4 text-xs leading-relaxed text-navy/40">
          Nothing here yet. Orders placed on{" "}
          <Link
            href="/order"
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-teal transition-colors hover:text-teal-dark"
          >
            /order
          </Link>{" "}
          appear in this list — if the form has already been used, check that{" "}
          <code className="rounded bg-navy/5 px-1.5 py-0.5 text-navy/70">
            supabase/migrations/20261205_phase2_orders.sql
          </code>{" "}
          has been run in the Supabase SQL Editor so orders are stored.
        </p>
      ) : (
        <p className="mt-4 text-xs leading-relaxed text-navy/40">
          Status buttons save the new stage and open WhatsApp with the message
          ready to send. Orders stay in the enquiries inbox as well — reply by
          email from there if the customer prefers it. Moving an order to{" "}
          <span className="font-medium text-navy/70">Order Dispatched</span>{" "}
          stamps the delivery date that{" "}
          <Link
            href="/admin/revenue"
            className="font-semibold text-teal transition-colors hover:text-teal-dark"
          >
            Revenue
          </Link>{" "}
          totals up.
        </p>
      )}
    </>
  );
}

/** Suspense fallback while the order list loads. */
function OrdersSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading orders">
      <div className="mb-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div
            key={index}
            className="rounded-2xl border border-navy/5 bg-white px-5 py-4 shadow-sm"
          >
            <span className="block h-3 w-20 animate-pulse rounded-full bg-navy/10" />
            <span className="mt-3 block h-6 w-10 animate-pulse rounded-lg bg-navy/10" />
          </div>
        ))}
      </div>

      <div className="h-80 animate-pulse rounded-2xl border border-navy/5 bg-white shadow-sm" />
    </div>
  );
}
