import type { Metadata } from "next";
import { Suspense } from "react";
import { Info } from "lucide-react";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { EnquiryTable } from "@/components/admin/EnquiryTable";
import { toAdminEnquiry } from "@/lib/data";
import { getAdminEnquiries } from "@/lib/queries";

export const metadata: Metadata = {
  title: "Enquiries | Fresh Fold Admin",
};

export default function AdminEnquiriesPage() {
  return (
    <>
      <AdminPageHeader
        eyebrow="Inbox"
        title="Enquiries"
        description="Every contact, commercial and online order submitted through the website, newest first."
      />

      <Suspense fallback={<EnquiriesSkeleton />}>
        <EnquiriesContent />
      </Suspense>
    </>
  );
}

async function EnquiriesContent() {
  const { rows, source } = await getAdminEnquiries();
  const enquiries = rows.map(toAdminEnquiry);

  const summary = [
    {
      label: "New",
      value: enquiries.filter((enquiry) => enquiry.status === "new").length,
    },
    {
      label: "In progress",
      value: enquiries.filter((enquiry) => enquiry.status === "in-progress")
        .length,
    },
    {
      label: "Quoted",
      value: enquiries.filter((enquiry) => enquiry.status === "quoted").length,
    },
    {
      label: "Closed",
      value: enquiries.filter((enquiry) => enquiry.status === "closed").length,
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
              Showing sample enquiries.
            </span>{" "}
            Supabase is not configured or unreachable — new submissions will
            appear here as soon as the database is connected.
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

      <EnquiryTable enquiries={enquiries} />

      <p className="mt-4 text-xs text-navy/40">
        Enquiries are stored in Supabase and emailed to the business inbox. Open
        the customer email address to reply directly.
      </p>
    </>
  );
}

/** Suspense fallback while the enquiry list loads. */
function EnquiriesSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading enquiries">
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
