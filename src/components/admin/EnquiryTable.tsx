"use client";

import { Fragment, useState } from "react";
import { ChevronDown, Eye, Inbox } from "lucide-react";
import { StatusBadge, TypeBadge, OrderStatusBadge } from "./EnquiryBadges";
import type { AdminEnquiry, EnquiryType } from "@/lib/data";
import { cn } from "@/lib/utils";

type EnquiryFilter = "all" | EnquiryType;

const filters: { value: EnquiryFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "contact", label: "Contact" },
  { value: "commercial", label: "Commercial" },
  { value: "order", label: "Orders" },
];

function countFor(enquiries: AdminEnquiry[], filter: EnquiryFilter) {
  return filter === "all"
    ? enquiries.length
    : enquiries.filter((enquiry) => enquiry.type === filter).length;
}

/**
 * `toAdminEnquiry()` writes "Not provided" for orders placed without an email
 * address, and a `mailto:` link to that text would be useless.
 */
function hasEmail(email: string) {
  return email.includes("@");
}

/**
 * Enquiry list with type filters and an expandable "View" row.
 * Rows arrive already formatted from `getAdminEnquiries()`.
 */
export function EnquiryTable({ enquiries: allEnquiries }: { enquiries: AdminEnquiry[] }) {
  const [filter, setFilter] = useState<EnquiryFilter>("all");
  const [openId, setOpenId] = useState<string | null>(null);

  const enquiries =
    filter === "all"
      ? allEnquiries
      : allEnquiries.filter((enquiry) => enquiry.type === filter);

  return (
    <div className="overflow-hidden rounded-2xl border border-navy/5 bg-white shadow-sm">
      {/* Toolbar */}
      <div className="flex flex-col gap-3 border-b border-navy/5 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div
          role="group"
          aria-label="Filter enquiries by type"
          className="flex flex-wrap items-center gap-2"
        >
          {filters.map(({ value, label }) => {
            const isActive = filter === value;

            return (
              <button
                key={value}
                type="button"
                onClick={() => setFilter(value)}
                aria-pressed={isActive}
                className={cn(
                  "inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-sm font-semibold transition-colors",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal focus-visible:ring-offset-2 focus-visible:ring-offset-white",
                  isActive
                    ? "bg-navy text-white"
                    : "bg-navy/5 text-navy/60 hover:bg-navy/10 hover:text-navy",
                )}
              >
                {label}
                <span
                  className={cn(
                    "rounded-full px-1.5 py-0.5 text-[11px]",
                    isActive
                      ? "bg-white/15 text-white"
                      : "bg-white text-navy/55",
                  )}
                >
                  {countFor(allEnquiries, value)}
                </span>
              </button>
            );
          })}
        </div>

        <p className="text-xs text-navy/45">
          Showing {enquiries.length} of {allEnquiries.length} enquiries
        </p>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full min-w-[54rem] border-collapse text-left">
          <caption className="sr-only">All website enquiries</caption>
          <thead>
            <tr className="bg-navy/[0.03] text-[11px] font-semibold uppercase tracking-[0.12em] text-navy/45">
              <th scope="col" className="px-5 py-3">
                Name
              </th>
              <th scope="col" className="px-5 py-3">
                Email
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
              <th scope="col" className="px-5 py-3 text-right">
                Action
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-navy/5">
            {enquiries.map((enquiry) => {
              const isOpen = openId === enquiry.id;
              const detailsId = `enquiry-details-${enquiry.id}`;

              return (
                <Fragment key={enquiry.id}>
                  <tr
                    className={cn(
                      "align-middle transition-colors",
                      isOpen ? "bg-teal/[0.04]" : "hover:bg-navy/[0.02]",
                    )}
                  >
                    <th scope="row" className="px-5 py-4 text-left">
                      <span className="block text-sm font-semibold text-navy">
                        {enquiry.name}
                      </span>
                      <span className="block text-xs text-navy/45">
                        {enquiry.business ?? "Individual customer"}
                      </span>
                    </th>

                    <td className="px-5 py-4 text-sm text-navy/70">
                      {hasEmail(enquiry.email) ? (
                        <a
                          href={`mailto:${enquiry.email}`}
                          className="transition-colors hover:text-teal"
                        >
                          {enquiry.email}
                        </a>
                      ) : (
                        <span className="text-navy/40">{enquiry.email}</span>
                      )}
                    </td>

                    <td className="px-5 py-4">
                      <TypeBadge type={enquiry.type} />
                    </td>

                    <td className="whitespace-nowrap px-5 py-4 text-sm text-navy/60">
                      {enquiry.date}
                    </td>

                    <td className="px-5 py-4">
                      {enquiry.orderStatus ? (
                        <OrderStatusBadge status={enquiry.orderStatus} />
                      ) : (
                        <StatusBadge status={enquiry.status} />
                      )}
                    </td>

                    <td className="px-5 py-4 text-right">
                      <button
                        type="button"
                        onClick={() =>
                          setOpenId(isOpen ? null : enquiry.id)
                        }
                        aria-expanded={isOpen}
                        aria-controls={detailsId}
                        className="inline-flex items-center gap-1.5 rounded-full border border-navy/10 px-3 py-1.5 text-xs font-semibold text-navy/70 transition-colors hover:border-teal/40 hover:bg-teal/5 hover:text-teal-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal"
                      >
                        <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                        {isOpen ? "Hide" : "View"}
                        <ChevronDown
                          className={cn(
                            "h-3.5 w-3.5 transition-transform",
                            isOpen && "rotate-180",
                          )}
                          aria-hidden="true"
                        />
                      </button>
                    </td>
                  </tr>

                  {isOpen ? (
                    <tr id={detailsId} className="bg-navy/[0.02]">
                      <td colSpan={6} className="px-5 pb-5 pt-1">
                        <div className="rounded-xl border border-navy/5 bg-white p-4">
                          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-navy/40">
                            Message
                          </p>
                          <p className="mt-1 whitespace-pre-line text-sm leading-relaxed text-navy/70">
                            {enquiry.message}
                          </p>

                          {enquiry.order ? (
                            <div className="mt-4 rounded-xl border border-teal/15 bg-teal/[0.04] p-4">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-navy/40">
                                  Order · {enquiry.reference}
                                </p>
                                <p className="text-sm font-bold text-navy">
                                  {enquiry.order.total}
                                </p>
                              </div>

                              <ul className="mt-3 space-y-2">
                                {enquiry.order.items.map((item) => (
                                  <li
                                    key={item.name}
                                    className="text-sm text-navy/70"
                                  >
                                    <div className="flex items-center justify-between gap-3">
                                      <span className="font-medium text-navy">
                                        {item.quantity} × {item.name}
                                      </span>
                                      <span className="font-semibold text-navy">
                                        {item.lineTotal}
                                      </span>
                                    </div>
                                    <p className="text-xs text-navy/45">
                                      {item.price} each
                                    </p>
                                  </li>
                                ))}
                              </ul>

                              <dl className="mt-3 grid gap-3 border-t border-teal/15 pt-3 text-sm sm:grid-cols-2">
                                <div>
                                  <dt className="text-xs text-navy/45">
                                    Collection address
                                  </dt>
                                  <dd className="mt-0.5 font-medium text-navy">
                                    {enquiry.order.address}
                                  </dd>
                                </div>
                                <div>
                                  <dt className="text-xs text-navy/45">
                                    Customer type
                                  </dt>
                                  <dd className="mt-0.5 font-medium text-navy">
                                    {enquiry.order.clientType ?? "Not provided"}
                                  </dd>
                                </div>
                                {enquiry.order.locationUrl ? (
                                  <div className="sm:col-span-2">
                                    <dt className="text-xs text-navy/45">
                                      Location link
                                    </dt>
                                    <dd className="mt-0.5">
                                      <a
                                        href={enquiry.order.locationUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="break-all font-medium text-teal transition-colors hover:text-teal-dark"
                                      >
                                        Open in maps
                                      </a>
                                    </dd>
                                  </div>
                                ) : null}
                              </dl>
                            </div>
                          ) : null}

                          <dl className="mt-4 grid gap-3 border-t border-navy/5 pt-3 text-sm sm:grid-cols-3">
                            <div>
                              <dt className="text-xs text-navy/45">Phone</dt>
                              <dd className="mt-0.5 font-medium text-navy">
                                {enquiry.phone}
                              </dd>
                            </div>
                            <div>
                              <dt className="text-xs text-navy/45">Postcode</dt>
                              <dd className="mt-0.5 font-medium text-navy">
                                {enquiry.postcode ?? "Not provided"}
                              </dd>
                            </div>
                            <div>
                              <dt className="text-xs text-navy/45">
                                Reference
                              </dt>
                              <dd className="mt-0.5 font-medium text-navy">
                                {enquiry.reference}
                              </dd>
                            </div>
                          </dl>
                        </div>
                      </td>
                    </tr>
                  ) : null}
                </Fragment>
              );
            })}

          </tbody>
        </table>
      </div>

      {enquiries.length === 0 ? (
        <div className="flex flex-col items-center gap-2 px-5 py-12 text-center">
          <Inbox className="h-6 w-6 text-navy/30" aria-hidden="true" />
          <p className="text-sm font-semibold text-navy">No enquiries found</p>
          <p className="text-xs text-navy/50">
            Try a different filter to see other messages.
          </p>
        </div>
      ) : null}
    </div>
  );
}
