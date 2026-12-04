import type { Metadata } from "next";
import { Suspense } from "react";
import { Info, Sparkles } from "lucide-react";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { getAdminServices } from "@/lib/queries";
import { resolveServiceIcon } from "@/lib/service-icons";

export const metadata: Metadata = {
  title: "Services | Fresh Fold Admin",
};

export default function AdminServicesPage() {
  return (
    <>
      <AdminPageHeader
        eyebrow="Content"
        title="Services"
        description="The service cards shown on the website. Each card pulls its icon, title and description from Supabase."
      />

      <Suspense fallback={<ServicesSkeleton />}>
        <ServicesContent />
      </Suspense>
    </>
  );
}

async function ServicesContent() {
  const { rows, source } = await getAdminServices();
  const published = rows.filter((row) => row.is_active).length;

  if (rows.length === 0) {
    return (
      <div className="rounded-2xl border border-navy/5 bg-white px-5 py-12 text-center shadow-sm">
        <Sparkles className="mx-auto h-6 w-6 text-navy/30" aria-hidden="true" />
        <p className="mt-2 text-sm font-semibold text-navy">No services yet</p>
        <p className="mt-1 text-xs text-navy/50">
          Run <code className="rounded bg-navy/5 px-1.5 py-0.5">supabase/schema.sql</code>{" "}
          to seed the default service list.
        </p>
      </div>
    );
  }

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
            service list from{" "}
            <code className="rounded bg-white px-1.5 py-0.5 text-xs text-navy/70">
              src/lib/data.ts
            </code>
            .
          </p>
        </div>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2">
        {rows.map((service) => {
          const Icon = resolveServiceIcon(service.icon_name);

          return (
            <article
              key={service.id}
              className="rounded-2xl border border-navy/5 bg-white p-5 shadow-sm transition-shadow hover:shadow-md"
            >
              <div className="flex items-start justify-between gap-3">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-teal/10 text-teal">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>

                <span
                  className={
                    service.is_active
                      ? "inline-flex items-center rounded-full bg-sage/15 px-2.5 py-1 text-xs font-semibold text-sage-dark"
                      : "inline-flex items-center rounded-full bg-navy/5 px-2.5 py-1 text-xs font-semibold text-navy/55"
                  }
                >
                  {service.is_active ? "Published" : "Hidden"}
                </span>
              </div>

              <h2 className="mt-4 text-base font-bold tracking-tight text-navy">
                {service.title}
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-navy/60">
                {service.description ?? "No description yet."}
              </p>

              <div className="mt-4 flex items-center justify-between border-t border-navy/5 pt-3">
                <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-navy/35">
                  {service.icon_name ?? "sparkles"} · #{service.sort_order}
                </span>

                <button
                  type="button"
                  disabled
                  aria-label={`Edit ${service.title} — coming soon`}
                  className="inline-flex items-center rounded-full border border-navy/10 px-3 py-1.5 text-xs font-semibold text-navy/35"
                >
                  Edit
                </button>
              </div>
            </article>
          );
        })}
      </div>

      <p className="mt-4 text-xs text-navy/40">
        {published} of {rows.length} services are published on the website.
        Editing will be enabled in the next phase.
      </p>
    </>
  );
}

/** Suspense fallback while the service list loads. */
function ServicesSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading services" className="grid gap-4 sm:grid-cols-2">
      {Array.from({ length: 4 }).map((_, index) => (
        <div
          key={index}
          className="h-44 animate-pulse rounded-2xl border border-navy/5 bg-white shadow-sm"
        />
      ))}
    </div>
  );
}
