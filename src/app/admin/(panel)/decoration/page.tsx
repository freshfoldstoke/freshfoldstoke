import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { ArrowUpRight, Info } from "lucide-react";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { WebDecorationPicker } from "@/components/admin/WebDecorationPicker";
import { SITE_DECORATION_KEY } from "@/lib/decoration";
import { getAdminSiteSettings } from "@/lib/queries";

export const metadata: Metadata = {
  title: "Web Decoration | Fresh Fold Admin",
};

/**
 * Admin → Web Decoration (`/admin/decoration`).
 *
 * The website look used to be an on/off switch inside Settings; it now has its
 * own page because there are three looks to compare. The picker writes the
 * `decoration` row in `site_settings` through `/api/admin/decoration`, and the
 * website layout turns that row into the classes from `src/lib/decoration.ts`.
 */
export default function AdminDecorationPage() {
  return (
    <>
      <AdminPageHeader
        eyebrow="Website design"
        title="Web Decoration"
        description="Pick how the public website looks: plain White, the light-blue Current skin, or the new Modern theme with the water photo background and dark buttons."
        actions={
          <Link
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-navy/10 px-3.5 text-xs font-semibold text-navy/70 transition-colors hover:border-navy/20 hover:text-navy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal focus-visible:ring-offset-2 focus-visible:ring-offset-white"
          >
            View website
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        }
      />

      <Suspense fallback={<DecorationSkeleton />}>
        <DecorationContent />
      </Suspense>
    </>
  );
}

async function DecorationContent() {
  const { rows, source } = await getAdminSiteSettings();

  const settings: Record<string, string> = {};
  for (const row of rows) settings[row.key] = row.value ?? "";

  return (
    <>
      {source === "sample" ? (
        <p className="mb-4 flex items-start gap-2 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs leading-relaxed text-amber-800">
          <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          Supabase is not reachable from this preview, so the saved decoration
          cannot be read or written. The picker below still shows the three looks
          — saving works again once the database is connected.
        </p>
      ) : null}

      <WebDecorationPicker decoration={settings[SITE_DECORATION_KEY] ?? ""} />

      <section className="mt-4 rounded-2xl border border-navy/5 bg-white p-5 shadow-sm">
        <h2 className="text-sm font-bold tracking-tight text-navy">
          What each option changes
        </h2>

        <ul className="mt-3 space-y-2 text-sm leading-relaxed text-navy/60">
          <li>
            <span className="font-semibold text-navy">White</span> — the plain
            off-white design. No decoration layers, no photo, nothing extra
            loaded.
          </li>
          <li>
            <span className="font-semibold text-navy">Current</span> — aqua
            gradients behind the header and hero, drifting bubbles and leaves,
            light-blue wave bands, blue-accented cards and the navy/teal footer.
          </li>
          <li>
            <span className="font-semibold text-navy">Modern</span> —{" "}
            <code className="rounded bg-navy/5 px-1.5 py-0.5 text-xs">
              public/BG.png
            </code>{" "}
            behind the header and hero under a light veil, charcoal nav pills
            with a blue underline and ring on hover, dark View Prices / Get
            Directions buttons, and a larger logo that beats like a heart on
            hover (held still for visitors who prefer reduced motion).
          </li>
        </ul>

        <p className="mt-4 text-xs leading-relaxed text-navy/40">
          Stored as one row in{" "}
          <code className="rounded bg-navy/5 px-1.5 py-0.5">site_settings</code>{" "}
          (key{" "}
          <code className="rounded bg-navy/5 px-1.5 py-0.5">decoration</code>,
          value <code className="rounded bg-navy/5 px-1.5 py-0.5">white</code>,{" "}
          <code className="rounded bg-navy/5 px-1.5 py-0.5">current</code> or{" "}
          <code className="rounded bg-navy/5 px-1.5 py-0.5">modern</code>). The
          decoration is independent of the colour theme in Settings → Website
          Appearance, so the two can be combined.
        </p>
      </section>
    </>
  );
}

function DecorationSkeleton() {
  return (
    <div className="animate-pulse rounded-2xl border border-navy/5 bg-white p-5 shadow-sm">
      <div className="h-4 w-40 rounded bg-navy/10" />
      <div className="mt-2 h-3 w-full max-w-lg rounded bg-navy/5" />
      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        <div className="h-44 rounded-xl bg-navy/5" />
        <div className="h-44 rounded-xl bg-navy/5" />
        <div className="h-44 rounded-xl bg-navy/5" />
      </div>
    </div>
  );
}
