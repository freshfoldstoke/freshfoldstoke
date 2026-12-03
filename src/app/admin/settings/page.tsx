import type { Metadata } from "next";
import { Clock, Info, Mail, MapPin, Phone } from "lucide-react";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { ShowcaseSettingsCard } from "@/components/admin/ShowcaseSettingsCard";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Settings | Fresh Fold Admin",
};

const businessEmail = "ukfreshfold@gmail.com";

export default function AdminSettingsPage() {
  const details = [
    {
      icon: MapPin,
      label: "Address",
      value: site.address.lines.join(", "),
    },
    { icon: Phone, label: "Phone", value: site.phone.display },
    { icon: Mail, label: "Enquiry inbox", value: businessEmail },
    {
      icon: Clock,
      label: "Opening hours",
      value: `Mon–Fri ${site.hours[0].time} · Sat ${site.hours[5].time} · Sun ${site.hours[6].time}`,
    },
  ] as const;

  return (
    <>
      <AdminPageHeader
        eyebrow="Configuration"
        title="Settings"
        description="Business details used across the website and in enquiry email notifications."
      />

      <ShowcaseSettingsCard />

      <div className="mb-5 flex items-start gap-3 rounded-2xl border border-teal/20 bg-teal/5 px-4 py-3">
        <Info
          className="mt-0.5 h-4 w-4 shrink-0 text-teal"
          aria-hidden="true"
        />
        <p className="text-sm leading-relaxed text-navy/70">
          <span className="font-semibold text-navy">Coming soon.</span> These
          values are read from{" "}
          <code className="rounded bg-white px-1.5 py-0.5 text-xs text-navy/70">
            src/lib/site.ts
          </code>{" "}
          for now — editing them here will be enabled with Supabase.
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <section className="rounded-2xl border border-navy/5 bg-white p-5 shadow-sm">
          <h2 className="text-base font-bold tracking-tight text-navy">
            Business details
          </h2>

          <dl className="mt-4 space-y-4">
            {details.map(({ icon: Icon, label, value }) => (
              <div key={label} className="flex items-start gap-3">
                <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-navy/5 text-navy/60">
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <dt className="text-[11px] font-semibold uppercase tracking-[0.12em] text-navy/40">
                    {label}
                  </dt>
                  <dd className="mt-0.5 text-sm font-medium text-navy">
                    {value}
                  </dd>
                </div>
              </div>
            ))}
          </dl>
        </section>

        <section className="rounded-2xl border border-navy/5 bg-white p-5 shadow-sm">
          <h2 className="text-base font-bold tracking-tight text-navy">
            Notifications
          </h2>
          <p className="mt-1.5 text-sm leading-relaxed text-navy/60">
            Enquiry notifications are delivered by email through Resend. The
            recipient address is set with the{" "}
            <code className="rounded bg-navy/5 px-1.5 py-0.5 text-xs text-navy/70">
              ENQUIRY_TO_EMAIL
            </code>{" "}
            environment variable.
          </p>

          <ul className="mt-4 space-y-2 text-sm text-navy/60">
            <li className="rounded-xl bg-navy/[0.02] px-3 py-2">
              Contact form → general inbox
            </li>
            <li className="rounded-xl bg-navy/[0.02] px-3 py-2">
              Commercial form → general inbox (subject prefixed “Commercial”)
            </li>
            <li className="rounded-xl bg-navy/[0.02] px-3 py-2">
              Replies go straight to the customer via{" "}
              <span className="font-medium text-navy">reply-to</span>
            </li>
          </ul>
        </section>
      </div>

      <div className="mt-4 rounded-2xl border border-navy/10 bg-white/60 px-5 py-4">
        <h2 className="text-sm font-bold tracking-tight text-navy">
          Security
        </h2>
        <p className="mt-1.5 text-xs leading-relaxed text-navy/50">
          This admin area is currently open for design review. Supabase Auth
          (email + password) will protect every <code>/admin</code> route, with
          sign-out wired to the Logout button.
        </p>
      </div>
    </>
  );
}
