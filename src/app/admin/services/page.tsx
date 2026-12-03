import type { Metadata } from "next";
import { Bed, Layers, Sparkles, Wind } from "lucide-react";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { mockServices } from "@/lib/admin-data";

export const metadata: Metadata = {
  title: "Services | Fresh Fold Admin",
};

const serviceIcons = [Sparkles, Wind, Layers, Bed] as const;

export default function AdminServicesPage() {
  return (
    <>
      <AdminPageHeader
        eyebrow="Content"
        title="Services"
        description="The services listed on the public website. Editing arrives with the Supabase integration."
      />

      <div className="mb-5 flex items-start gap-3 rounded-2xl border border-teal/20 bg-teal/5 px-4 py-3">
        <Sparkles
          className="mt-0.5 h-4 w-4 shrink-0 text-teal"
          aria-hidden="true"
        />
        <p className="text-sm leading-relaxed text-navy/70">
          <span className="font-semibold text-navy">
            Management panel coming soon.
          </span>{" "}
          This is a static preview of the {mockServices.length} services
          currently published on the site.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {mockServices.map((service, index) => {
          const Icon = serviceIcons[index % serviceIcons.length];

          return (
            <article
              key={service.id}
              className="rounded-2xl border border-navy/5 bg-white p-5 shadow-sm transition-shadow hover:shadow-md"
            >
              <div className="flex items-start justify-between gap-3">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-teal/10 text-teal">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>

                <span className="inline-flex items-center rounded-full bg-sage/15 px-2.5 py-1 text-xs font-semibold capitalize text-sage-dark">
                  {service.status}
                </span>
              </div>

              <h2 className="mt-4 text-base font-bold tracking-tight text-navy">
                {service.name}
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-navy/60">
                {service.summary}
              </p>

              <div className="mt-4 flex items-center justify-between border-t border-navy/5 pt-3">
                <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-navy/35">
                  {service.id}
                </span>

                <button
                  type="button"
                  disabled
                  aria-label={`Edit ${service.name} — coming soon`}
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
        Service descriptions can be reused word-for-word from the public
        services page once the database tables exist.
      </p>
    </>
  );
}
