import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Clock, Inbox, Sparkles, Tags, Users } from "lucide-react";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { StatsCard } from "@/components/admin/StatsCard";
import { StatusBadge, TypeBadge } from "@/components/admin/EnquiryBadges";
import { adminStats, recentEnquiries } from "@/lib/admin-data";

export const metadata: Metadata = {
  title: "Dashboard | Fresh Fold Admin",
};

const stats = [
  {
    label: "Total Enquiries",
    value: adminStats.totalEnquiries,
    icon: Inbox,
    accent: "teal",
    hint: "Website enquiries received",
  },
  {
    label: "Pending Quotes",
    value: adminStats.pendingQuotes,
    icon: Clock,
    accent: "amber",
    hint: "Commercial requests awaiting a price",
  },
  {
    label: "Active Services",
    value: adminStats.activeServices,
    icon: Sparkles,
    accent: "sage",
    hint: "Live on the public website",
  },
  {
    label: "Total Users",
    value: adminStats.totalUsers,
    icon: Users,
    accent: "navy",
    hint: "Registered customer accounts",
  },
] as const;

const quickActions = [
  {
    href: "/admin/enquiries",
    label: "Review enquiries",
    description: "Read and respond to new messages",
    icon: Inbox,
  },
  {
    href: "/admin/pricing",
    label: "Update pricing",
    description: "Machine capacities and price list",
    icon: Tags,
  },
  {
    href: "/admin/services",
    label: "Manage services",
    description: "What the shop offers online",
    icon: Sparkles,
  },
] as const;

export default function AdminDashboardPage() {
  return (
    <>
      <AdminPageHeader
        eyebrow="Overview"
        title="Dashboard"
        description="A quick snapshot of enquiries and content for Fresh Fold Stoke."
        actions={
          <Link
            href="/admin/enquiries"
            className="inline-flex h-10 items-center justify-center gap-2 rounded-full bg-teal px-5 text-sm font-semibold text-white shadow-lg shadow-teal/25 transition-colors hover:bg-teal-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
          >
            All enquiries
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        }
      />

      {/* Stat cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map(({ label, value, icon, accent, hint }) => (
          <StatsCard
            key={label}
            label={label}
            value={value}
            icon={icon}
            accent={accent}
            hint={hint}
          />
        ))}
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-3">
        {/* Recent enquiries */}
        <section className="xl:col-span-2">
          <div className="overflow-hidden rounded-2xl border border-navy/5 bg-white shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-navy/5 px-5 py-4">
              <div>
                <h2 className="text-base font-bold tracking-tight text-navy">
                  Recent Enquiries
                </h2>
                <p className="mt-0.5 text-xs text-navy/50">
                  Latest messages from the website forms
                </p>
              </div>

              <Link
                href="/admin/enquiries"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-teal transition-colors hover:text-teal-dark"
              >
                View all
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[40rem] border-collapse text-left">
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
          </div>
        </section>

        {/* Side column */}
        <div className="space-y-6">
          <section className="rounded-2xl border border-navy/5 bg-white p-5 shadow-sm">
            <h2 className="text-base font-bold tracking-tight text-navy">
              Quick Actions
            </h2>

            <ul className="mt-4 space-y-2">
              {quickActions.map(({ href, label, description, icon: Icon }) => (
                <li key={href}>
                  <Link
                    href={href}
                    className="group flex items-start gap-3 rounded-xl border border-transparent px-3 py-2.5 transition-colors hover:border-teal/20 hover:bg-teal/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal"
                  >
                    <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-navy/5 text-navy/60 transition-colors group-hover:bg-teal/10 group-hover:text-teal">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-sm font-semibold text-navy">
                        {label}
                      </span>
                      <span className="block text-xs text-navy/50">
                        {description}
                      </span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>

          <section className="rounded-2xl border border-teal/20 bg-teal/5 p-5">
            <h2 className="text-sm font-bold tracking-tight text-navy">
              Design preview
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-navy/60">
              These numbers are dummy data. Once Supabase is connected, the
              dashboard will show live enquiries, quotes and content from the
              database.
            </p>
          </section>
        </div>

      </div>
    </>
  );
}
