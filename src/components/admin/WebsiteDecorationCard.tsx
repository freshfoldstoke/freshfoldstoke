"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CheckCircle2, RotateCcw, Save, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

type SaveStatus =
  | { state: "idle" }
  | { state: "saving" }
  | { state: "saved" }
  | { state: "error"; message: string };

/**
 * Admin → Settings → "Website Decoration".
 *
 * A single opt-in switch for the premium skin of the public website: aqua
 * gradients behind the header and hero, soft bubbles and plants, light-blue
 * waves behind the services, white pricing/FAQ bands with blue-accented cards
 * and a deep navy/teal wave footer (see the `[data-decoration="on"]` block in
 * `globals.css`).
 *
 * The switch is **OFF by default**; while it is off the website keeps exactly
 * the white / off-white design it has today. **Save** stores `on` or `off` in
 * `site_settings` (key `decoration`) through `/api/admin/decoration`, which also
 * expires the `site-settings` cache so every visitor sees the change straight
 * away — this panel itself is never decorated.
 */
export function WebsiteDecorationCard({ enabled }: { enabled: boolean }) {
  const router = useRouter();
  const [selected, setSelected] = useState(enabled);
  const [status, setStatus] = useState<SaveStatus>({ state: "idle" });

  const dirty = selected !== enabled;

  async function save() {
    setStatus({ state: "saving" });

    try {
      const response = await fetch("/api/admin/decoration", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ enabled: selected }),
      });

      if (!response.ok) {
        const result = (await response.json().catch(() => ({}))) as {
          error?: string;
        };

        setStatus({
          state: "error",
          message:
            result.error ??
            "Could not save the setting — the website is unchanged. Please try again.",
        });
        return;
      }

      setStatus({ state: "saved" });
      router.refresh();
    } catch {
      setStatus({
        state: "error",
        message:
          "Could not reach the server — the setting was not saved. Check your connection and try again.",
      });
    }
  }

  return (
    <section className="mb-4 rounded-2xl border border-navy/5 bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-teal/10 text-teal">
            <Sparkles className="h-4 w-4" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h2 className="text-base font-bold tracking-tight text-navy">
              Website Decoration
            </h2>
            <p className="mt-1 max-w-2xl text-sm leading-relaxed text-navy/60">
              The premium skin for the public website — aqua gradients behind the
              header and hero, soft bubbles and plants, light-blue waves behind
              the services, blue-accented pricing and FAQ cards and a deep
              navy/teal wave footer. Off keeps the clean white / off-white
              design. This admin panel is never affected.
            </p>
          </div>
        </div>

        <p className="text-xs text-navy/45">
          {enabled ? "Live: ON" : "Live: OFF (default)"}
        </p>
      </div>

      {/* Switch row */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-navy/10 bg-navy/[0.02] p-4">
        <div className="min-w-0">
          <p className="text-sm font-semibold text-navy">
            Apply the premium decoration
          </p>
          <p className="mt-0.5 text-xs leading-relaxed text-navy/55">
            {selected
              ? "The website will use the decorated backgrounds and gradients once saved."
              : "The website keeps its plain backgrounds — the default look."}
          </p>
        </div>

        <button
          type="button"
          role="switch"
          aria-checked={selected}
          aria-label="Website decoration"
          onClick={() => {
            setSelected((current) => !current);
            setStatus({ state: "idle" });
          }}
          className={cn(
            "relative inline-flex h-8 w-14 shrink-0 items-center rounded-full border transition-colors duration-200",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal focus-visible:ring-offset-2 focus-visible:ring-offset-white",
            selected
              ? "border-teal bg-teal"
              : "border-navy/15 bg-navy/10 hover:bg-navy/15",
          )}
        >
          <span
            className={cn(
              "h-6 w-6 rounded-full bg-white shadow-sm transition-transform duration-200",
              selected ? "translate-x-7" : "translate-x-1",
            )}
          />
        </button>
      </div>

      {/* Mini preview of the two looks */}
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <div
          aria-hidden="true"
          className={cn(
            "overflow-hidden rounded-xl border bg-white transition-colors",
            !selected ? "border-teal/40 ring-2 ring-teal/20" : "border-navy/10",
          )}
        >
          <div className="flex h-14 items-center gap-2 border-b border-navy/5 bg-bg px-3">
            <span className="h-2 w-2 rounded-full bg-teal/60" />
            <span className="h-1.5 w-10 rounded-full bg-navy/15" />
            <span className="ml-auto h-1.5 w-6 rounded-full bg-navy/10" />
          </div>
          <div className="space-y-1.5 px-3 py-4">
            <span className="block h-2 w-24 rounded-full bg-navy/20" />
            <span className="block h-1.5 w-32 rounded-full bg-navy/10" />
            <span className="mt-2 block h-4 w-16 rounded-full bg-teal/70" />
          </div>
          <p className="border-t border-navy/5 px-3 py-2 text-[11px] font-semibold text-navy/50">
            OFF — plain white / off-white
          </p>
        </div>

        <div
          aria-hidden="true"
          className={cn(
            "overflow-hidden rounded-xl border bg-white transition-colors",
            selected ? "border-teal/40 ring-2 ring-teal/20" : "border-navy/10",
          )}
        >
          <div className="relative flex h-14 items-center gap-2 overflow-hidden border-b border-[#0a6076]/10 bg-[linear-gradient(180deg,#f0fafe_0%,#d8f0fa_100%)] px-3">
            <span className="absolute -right-2 -top-3 h-8 w-8 rounded-full bg-white/70" />
            <span className="absolute right-6 top-6 h-4 w-4 rounded-full bg-white/60" />
            <span className="relative h-2 w-2 rounded-full bg-[#128fa9]" />
            <span className="relative h-1.5 w-10 rounded-full bg-navy/20" />
            <span className="relative ml-auto h-1.5 w-6 rounded-full bg-navy/15" />
          </div>
          <div className="relative space-y-1.5 overflow-hidden bg-[radial-gradient(ellipse_60%_60%_at_85%_0%,rgba(255,255,255,0.7),transparent_70%),linear-gradient(180deg,#eaf9fe_0%,#d3eef9_100%)] px-3 py-4">
            <span className="absolute bottom-1 left-2 h-6 w-4 rotate-12 rounded-[100%_0_100%_0] bg-[#b7dcc0]/70" />
            <span className="relative block h-2 w-24 rounded-full bg-navy/25" />
            <span className="relative block h-1.5 w-32 rounded-full bg-navy/15" />
            <span className="relative mt-2 block h-4 w-16 rounded-full bg-teal/80" />
          </div>
          <p className="border-t border-navy/5 px-3 py-2 text-[11px] font-semibold text-navy/50">
            ON — aqua gradient, bubbles &amp; plants
          </p>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-navy/5 pt-4">
        <p className="text-xs leading-relaxed text-navy/40">
          {dirty
            ? "Not saved yet — the website is still showing the saved look."
            : enabled
              ? "Saved in site_settings (key “decoration”) — decoration is on."
              : "Saved in site_settings (key “decoration”) — decoration is off."}{" "}
          <Link
            href="/"
            target="_blank"
            className="font-semibold text-teal hover:text-teal-dark"
          >
            Preview website
          </Link>
        </p>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setSelected(enabled);
              setStatus({ state: "idle" });
            }}
            disabled={!dirty || status.state === "saving"}
            className="inline-flex items-center gap-1.5 rounded-full border border-navy/10 px-3 py-1.5 text-xs font-semibold text-navy/70 transition-colors hover:border-navy/20 hover:text-navy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal focus-visible:ring-offset-2 focus-visible:ring-offset-white disabled:pointer-events-none disabled:opacity-40"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Discard
          </button>

          <Button
            size="sm"
            onClick={() => void save()}
            disabled={!dirty || status.state === "saving"}
          >
            <Save className="h-4 w-4" aria-hidden="true" />
            {status.state === "saving" ? "Saving…" : "Save decoration"}
          </Button>
        </div>
      </div>

      {status.state === "saved" ? (
        <p
          role="status"
          className="mt-3 flex items-start gap-2 rounded-xl border border-sage/30 bg-sage/10 px-3 py-2 text-xs font-medium text-sage-dark"
        >
          <CheckCircle2
            className="mt-0.5 h-3.5 w-3.5 shrink-0"
            aria-hidden="true"
          />
          Saved — the website is now {selected ? "decorated" : "back to the plain design"} for
          every visitor.
        </p>
      ) : null}

      {status.state === "error" ? (
        <p
          role="alert"
          className="mt-3 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-600"
        >
          {status.message}
        </p>
      ) : null}
    </section>
  );
}
