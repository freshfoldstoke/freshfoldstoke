import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { ArrowRight, Clock, Inbox, Info, Sparkles, Tags } from "lucide-react";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { StatsCard } from "@/components/admin/StatsCard";
import { StatusBadge, TypeBadge } from "@/components/admin/EnquiryBadges";
import { toAdminEnquiry } from "@/lib/data";
import {
  getAdminEnquiries,
  getAdminPricing,
  getAdminServices,
} from "@/lib/queries";

export const metadata: Metadata = {
  title: "Dashboard | Fresh Fold Admin",
};

const quickActions = [
  {
    href: "/admin/enquiries",
    label: "Review enquiries",
    description: "Reply to new contact and commercial requests.",
  },
  {
    href: "/admin/orders",
    label: "Update orders",
    description: "Move an order along and message the customer on WhatsApp.",
  },
  {
    href: "/admin/revenue",
    label: "Track revenue",
    description: "Delivered takings by date, split general and commercial.",
  },
  {
    href: "/admin/pricing",
    label: "Update prices",
    description: "Confirm the £TBC rows on the public pricing page.",
  },
  {
    href: "/admin/services",
    label: "Manage services",
    description: "Keep the service cards on the website current.",
  },
  {
    href: "/admin/settings",
    label: "Business details",
    description: "Phone, address and opening hours used site-wide.",
  },
] as const;

export default function AdminDashboardPage() {
  return (
    <>
      <AdminPageHeader
        eyebrow="Overview"
        title="Dashboard"
        description="A live snapshot of website enquiries, the price list and the published services."
        actions={
          <Link
            href="/admin/enquiries"
            className="inline-flex h-10 items-center justify-center gap-2 rounded-full bg-teal px-5 text-sm font-semibold text-white shadow-lg shadow-teal/25 transition-colors hover:bg-teal-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal focus-visible:ring-offset-2"
          >
            View enquiries
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        }
      />

      <Suspense fallback={<DashboardSkeleton />}>
        <DashboardContent />
      </Suspense>
    </>
  );
}

async function DashboardContent() {
  const [enquiries, pricing, services] = await Promise.all([
    getAdminEnquiries(),
    getAdminPricing(),
    getAdminServices(),
  ]);

  const enquiriesView = enquiries.rows.map(toAdminEnquiry);
  const recentEnquiries = enquiriesView.slice(0, 4);

  const pendingQuotes = enquiriesView.filter(
    (row) =>
      row.type === "commercial" &&
      (row.status === "new" || row.status === "in-progress"),
  ).length;

  const stats = [
    {
      label: "Total Enquiries",
      value: enquiriesView.length,
      icon: Inbox,
      accent: "teal" as const,
      hint: "Submitted through the website",
    },
    {
      label: "Pending Quotes",
      value: pendingQuotes,
      icon: Clock,
      accent: "amber" as const,
      hint: "Commercial requests needing a price",
    },
    {
      label: "Active Services",
      value: services.rows.filter((row) => row.is_active).length,
      icon: Sparkles,
      accent: "sage" as const,
      hint: "Published on the services page",
    },
    {
      label: "Price List Rows",
      value: pricing.rows.filter((row) => row.is_active).length,
      icon: Tags,
      accent: "navy" as const,
      hint: "Shown on the public pricing page",
    },
  ];

  const usingSampleData = [enquiries, pricing, services].some(
    (result) => result.source === "sample",
  );

  return (
    <>
      {usingSampleData ? (
        <div className="mb-5 flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3">
          <Info
            className="mt-0.5 h-4 w-4 shrink-0 text-amber-600"
            aria-hidden="true"
          />
          <p className="text-sm leading-relaxed text-navy/70">
            <span className="font-semibold text-navy">
              Showing sample data.
            </span>{" "}
            Supabase is not configured or unreachable, so the panel is using the
            placeholder rows from{" "}
            <code className="rounded bg-white px-1.5 py-0.5 text-xs text-navy/70">
              src/lib/data.ts
            </code>
            . Add the Supabase environment variables and run{" "}
            <code className="rounded bg-white px-1.5 py-0.5 text-xs text-navy/70">
              supabase/schema.sql
            </code>{" "}
            to switch to live data.
          </p>
        </div>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <StatsCard key={stat.label} {...stat} />
        ))}
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-3">
        {/* Recent enquiries */}
        <section className="xl:col-span-2">
          <div className="overflow-hidden rounded-2xl border border-navy/5 bg-white shadow-sm">
            <div className="flex items-center justify-between gap-3 border-b border-navy/5 px-5 py-4">
              <h2 className="text-base font-bold tracking-tight text-navy">
                Recent Enquiries
              </h2>
              <Link
                href="/admin/enquiries"
                className="inline-flex items-center gap-1 text-xs font-semibold text-teal transition-colors hover:text-teal-dark"
              >
                View all
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>

            {recentEnquiries.length === 0 ? (
              <div className="flex flex-col items-center gap-2 px-5 py-12 text-center">
                <Inbox className="h-6 w-6 text-navy/30" aria-hidden="true" />
                <p className="text-sm font-semibold text-navy">
                  No enquiries yet
                </p>
                <p className="text-xs text-navy/50">
                  New website enquiries will appear here.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[36rem] border-collapse text-left">
                  <caption className="sr-only">
                    Most recent website enquiries
                  </caption>
                  <thead>
                    <tr className="bg-navy/[0.03] text-[11px] font-semibold uppercase tracking-[0.12em] text-navy/45">
                      <th scope="col" className="px-5 py-3">
                        Name
                      </th>
                      <th scope="col" className="px-5 py-3">
                        Type
                      </th>
                      <th scope="col" className="px-5 py-3">
                        Date
                      </th>
                      <th scope="col" className="px-5 py-3">
                        Status
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-navy/5">
                    {recentEnquiries.map((enquiry) => (
                      <tr
                        key={enquiry.id}
                        className="transition-colors hover:bg-navy/[0.02]"
                      >
                        <th scope="row" className="px-5 py-4 text-left">
                          <span className="block text-sm font-semibold text-navy">
                            {enquiry.name}
                          </span>
                          <span className="block text-xs text-navy/45">
                            {enquiry.business ?? "Individual customer"}
                          </span>
                        </th>
                        <td className="px-5 py-4">
                          <TypeBadge type={enquiry.type} />
                        </td>
                        <td className="whitespace-nowrap px-5 py-4 text-sm text-navy/60">
                          {enquiry.date}
                        </td>
                        <td className="px-5 py-4">
                          <StatusBadge status={enquiry.status} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </section>

        {/* Quick actions */}
        <section className="rounded-2xl border border-navy/5 bg-white p-5 shadow-sm">
          <h2 className="text-base font-bold tracking-tight text-navy">
            Quick Actions
          </h2>

          <ul className="mt-4 space-y-2">
            {quickActions.map(({ href, label, description }) => (
              <li key={href}>
                <Link
                  href={href}
                  className="group flex items-start gap-3 rounded-xl px-3 py-2.5 transition-colors hover:bg-navy/[0.03] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal"
                >
                  <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-teal/10 text-teal transition-colors group-hover:bg-teal group-hover:text-white">
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-sm font-semibold text-navy">
                      {label}
                    </span>
                    <span className="mt-0.5 block text-xs leading-relaxed text-navy/50">
                      {description}
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}

/** Suspense fallback while the three admin reads resolve. */
function DashboardSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading dashboard">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div
            key={index}
            className="rounded-2xl border border-navy/5 bg-white p-5 shadow-sm"
          >
            <span className="block h-3 w-24 animate-pulse rounded-full bg-navy/10" />
            <span className="mt-4 block h-7 w-12 animate-pulse rounded-lg bg-navy/10" />
            <span className="mt-4 block h-3 w-32 animate-pulse rounded-full bg-navy/[0.07]" />
          </div>
        ))}
      </div>

      <div className="mt-6 h-64 animate-pulse rounded-2xl border border-navy/5 bg-white shadow-sm" />
    </div>
  );
}
