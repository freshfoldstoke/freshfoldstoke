import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Inbox } from "lucide-react";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { EnquiryTable } from "@/components/admin/EnquiryTable";
import { mockEnquiries } from "@/lib/admin-data";

export const metadata: Metadata = {
  title: "Enquiries | Fresh Fold Admin",
};

export default function AdminEnquiriesPage() {
  const newCount = mockEnquiries.filter(
    (enquiry) => enquiry.status === "new",
  ).length;
  const commercialCount = mockEnquiries.filter(
    (enquiry) => enquiry.type === "commercial",
  ).length;
  const contactCount = mockEnquiries.length - commercialCount;

  const pills = [
    { label: `${mockEnquiries.length} total`, tone: "bg-navy/5 text-navy/60" },
    { label: `${commercialCount} commercial`, tone: "bg-teal/10 text-teal-dark" },
    { label: `${contactCount} contact`, tone: "bg-navy/5 text-navy/60" },
  ] as const;

  return (
    <>
      <AdminPageHeader
        eyebrow="Inbox"
        title="Enquiries"
        description="Every message sent through the contact and commercial forms. Use View to read the full enquiry."
        actions={
          <Link
            href="/"
            className="inline-flex h-10 items-center justify-center gap-2 rounded-full border border-navy/15 px-4 text-sm font-semibold text-navy/70 transition-colors hover:border-navy/30 hover:bg-navy/5 hover:text-navy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Website
          </Link>
        }
      />

      {/* Summary strip */}
      <div className="mb-5 flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center gap-2 rounded-full bg-teal/10 px-3 py-1 text-xs font-semibold text-teal-dark">
          <Inbox className="h-3.5 w-3.5" aria-hidden="true" />
          {newCount} new
        </span>

        {pills.map(({ label, tone }) => (
          <span
            key={label}
            className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ${tone}`}
          >
            {label}
          </span>
        ))}
      </div>

      <EnquiryTable />

      <p className="mt-4 text-xs text-navy/40">
        Dummy records for design review — replies, status changes and delete
        actions will be enabled once Supabase is connected.
      </p>
    </>
  );
}
