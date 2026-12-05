import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import {
  Building2,
  Car,
  Clock,
  Info,
  Link2,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
} from "lucide-react";
import type { ComponentType } from "react";
import {
  FacebookIcon,
  InstagramIcon,
  TwitterIcon,
  YoutubeIcon,
} from "@/components/brand/social-icons";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { OrderItemsPricingCard } from "@/components/admin/OrderItemsPricingCard";
import { ShowcaseSettingsCard } from "@/components/admin/ShowcaseSettingsCard";
import { WebsiteAppearanceCard } from "@/components/admin/WebsiteAppearanceCard";
import { getAdminSiteSettings, getOrderCatalogue } from "@/lib/queries";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Settings | Fresh Fold Admin",
};

export default function AdminSettingsPage() {
  return (
    <>
      <AdminPageHeader
        eyebrow="Configuration"
        title="Settings"
        description="Business details used across the website and in enquiry email notifications."
      />

      <ShowcaseSettingsCard />

      <Suspense fallback={<SettingsSkeleton />}>
        <SettingsContent />
      </Suspense>
    </>
  );
}

async function SettingsContent() {
  const [{ rows, source }, catalogue] = await Promise.all([
    getAdminSiteSettings(),
    getOrderCatalogue(),
  ]);
  const settings = Object.fromEntries(
    rows.map((row) => [row.key, row.value ?? ""]),
  ) as Record<string, string>;

  const details = [
    { icon: Building2, label: "Business name", value: settings.business_name },
    { icon: MapPin, label: "Address", value: settings.address },
    { icon: Phone, label: "Phone", value: settings.phone },
    { icon: Mail, label: "Enquiry inbox", value: settings.email },
  ].filter((detail) => detail.value);

  const location = [
    { icon: Clock, label: "Opening hours", value: settings.opening_hours },
    { icon: Car, label: "Parking", value: settings.parking },
    { icon: Link2, label: "Directions link", value: settings.directions_url },
  ].filter((detail) => detail.value);

  const channels: {
    icon: ComponentType<{ className?: string }>;
    label: string;
    value: string;
  }[] = [
    { icon: MessageCircle, label: "WhatsApp", value: settings.whatsapp },
    { icon: Phone, label: "Top bar phone", value: settings.top_bar_phone },
    { icon: MapPin, label: "Top bar address", value: settings.top_bar_address },
    { icon: FacebookIcon, label: "Facebook", value: settings.social_facebook },
    {
      icon: InstagramIcon,
      label: "Instagram",
      value: settings.social_instagram,
    },
    { icon: TwitterIcon, label: "Twitter / X", value: settings.social_twitter },
    { icon: YoutubeIcon, label: "YouTube", value: settings.social_youtube },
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
            <span className="font-semibold text-navy">Showing defaults.</span>{" "}
            The{" "}
            <code className="rounded bg-white px-1.5 py-0.5 text-xs text-navy/70">
              site_settings
            </code>{" "}
            table is not reachable, so these values come from{" "}
            <code className="rounded bg-white px-1.5 py-0.5 text-xs text-navy/70">
              src/lib/site.ts
            </code>
            .
          </p>
        </div>
      ) : null}

      <WebsiteAppearanceCard theme={settings.theme ?? ""} />

      <p className="mb-4 flex items-start gap-2 rounded-2xl border border-navy/5 bg-white px-4 py-3 text-xs leading-relaxed text-navy/50 shadow-sm">
        <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        Looking for the website decoration? It now has its own page —{" "}
        <Link
          href="/admin/decoration"
          className="font-semibold text-teal underline-offset-2 hover:underline"
        >
          Admin → Web Decoration
        </Link>
        .
      </p>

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
                  <dd className="mt-0.5 break-words text-sm font-medium text-navy">
                    {value}
                  </dd>
                </div>
              </div>
            ))}
          </dl>
        </section>

        <section className="rounded-2xl border border-navy/5 bg-white p-5 shadow-sm">
          <h2 className="text-base font-bold tracking-tight text-navy">
            Visiting &amp; hours
          </h2>

          <dl className="mt-4 space-y-4">
            {location.map(({ icon: Icon, label, value }) => (
              <div key={label} className="flex items-start gap-3">
                <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-navy/5 text-navy/60">
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <dt className="text-[11px] font-semibold uppercase tracking-[0.12em] text-navy/40">
                    {label}
                  </dt>
                  <dd className="mt-0.5 break-words text-sm font-medium text-navy">
                    {value}
                  </dd>
                </div>
              </div>
            ))}
          </dl>

          <p className="mt-4 text-xs leading-relaxed text-navy/45">
            These values feed the header, footer, contact section and enquiry
            emails. Editing them here will be enabled in the next phase.
          </p>
        </section>
      </div>

      <section className="mt-4 rounded-2xl border border-navy/5 bg-white p-5 shadow-sm">
        <h2 className="text-base font-bold tracking-tight text-navy">
          Top bar &amp; social channels
        </h2>
        <p className="mt-1.5 text-sm leading-relaxed text-navy/60">
          Shown in the strip above the header on every page, in the floating
          WhatsApp button and in the footer. Leave a social link empty and the
          icon points at{" "}
          <code className="rounded bg-navy/5 px-1.5 py-0.5 text-xs text-navy/70">
            #
          </code>{" "}
          until the real profile URL is added.
        </p>

        <dl className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {channels.map(({ icon: Icon, label, value }) => (
            <div key={label} className="flex items-start gap-3">
              <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-navy/5 text-navy/60">
                <Icon className="h-4 w-4" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <dt className="text-[11px] font-semibold uppercase tracking-[0.12em] text-navy/40">
                  {label}
                </dt>
                <dd
                  className={cn(
                    "mt-0.5 break-all text-sm font-medium",
                    value ? "text-navy" : "text-navy/35",
                  )}
                >
                  {value || "Not set"}
                </dd>
              </div>
            </div>
          ))}
        </dl>
      </section>

      <OrderItemsPricingCard items={catalogue} />

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <section className="rounded-2xl border border-navy/5 bg-white p-5 shadow-sm">
          <h2 className="text-base font-bold tracking-tight text-navy">
            Notifications
          </h2>
          <p className="mt-1.5 text-sm leading-relaxed text-navy/60">
            Every enquiry is stored in Supabase and emailed through Resend. The
            recipient address is set with the{" "}
            <code className="rounded bg-navy/5 px-1.5 py-0.5 text-xs text-navy/70">
              ENQUIRY_TO_EMAIL
            </code>{" "}
            environment variable.
          </p>

          <ul className="mt-4 space-y-2 text-sm text-navy/60">
            <li className="rounded-xl bg-navy/[0.02] px-3 py-2">
              Contact form → saved to the inbox and emailed
            </li>
            <li className="rounded-xl bg-navy/[0.02] px-3 py-2">
              Commercial form → saved to the inbox and emailed (subject prefixed
              “Commercial”)
            </li>
            <li className="rounded-xl bg-navy/[0.02] px-3 py-2">
              Order form → saved with the item list, total and ORD- reference,
              then emailed (subject prefixed “Order”)
            </li>
            <li className="rounded-xl bg-navy/[0.02] px-3 py-2">
              Replies go straight to the customer via{" "}
              <span className="font-medium text-navy">reply-to</span>
            </li>
          </ul>
        </section>

        <section className="rounded-2xl border border-navy/5 bg-white p-5 shadow-sm">
          <h2 className="text-base font-bold tracking-tight text-navy">Access</h2>
          <p className="mt-1.5 text-sm leading-relaxed text-navy/60">
            The admin panel is protected by Supabase Auth (email + password) and
            Row Level Security. Signed-out visitors are redirected to{" "}
            <code className="rounded bg-navy/5 px-1.5 py-0.5 text-xs text-navy/70">
              /admin/login
            </code>
            .
          </p>

          <ul className="mt-4 space-y-2 text-xs text-navy/55">
            <li className="rounded-xl bg-navy/[0.02] px-3 py-2">
              Only members of the{" "}
              <span className="font-medium text-navy">admins</span> allow-list in{" "}
              <code>supabase/schema.sql</code> can sign in.
            </li>
            <li className="rounded-xl bg-navy/[0.02] px-3 py-2">
              Use the sign-out button in the top bar to end the session.
            </li>
          </ul>
        </section>
      </div>
    </>
  );
}

/** Suspense fallback while the settings load. */
function SettingsSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading settings"
      className="grid gap-4 lg:grid-cols-2"
    >
      <div className="h-64 animate-pulse rounded-2xl border border-navy/5 bg-white shadow-sm" />
      <div className="h-64 animate-pulse rounded-2xl border border-navy/5 bg-white shadow-sm" />
    </div>
  );
}
