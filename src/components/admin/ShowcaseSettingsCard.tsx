"use client";

import Link from "next/link";
import { ArrowUpRight, Images, RotateCcw } from "lucide-react";
import {
  defaultShowcaseSettings,
  type ShowcaseSettings,
} from "@/lib/showcase-settings";
import { useShowcaseSettings } from "@/lib/use-showcase-settings";
import { cn } from "@/lib/utils";

interface SwitchRowProps {
  label: string;
  description: string;
  checked: boolean;
  onChange: (next: boolean) => void;
}

/** Compact labelled switch matching the admin panel's rounded card styling. */
function SwitchRow({ label, description, checked, onChange }: SwitchRowProps) {
  const labelId = `showcase-${label.toLowerCase().replace(/\s+/g, "-")}`;

  return (
    <div className="flex items-start justify-between gap-4 rounded-xl bg-navy/[0.02] px-4 py-3">
      <div className="min-w-0">
        <p id={labelId} className="text-sm font-semibold text-navy">
          {label}
        </p>
        <p className="mt-0.5 text-xs leading-relaxed text-navy/50">
          {description}
        </p>
      </div>

      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-labelledby={labelId}
        onClick={() => onChange(!checked)}
        className={cn(
          "relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors duration-200",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal focus-visible:ring-offset-2 focus-visible:ring-offset-white",
          checked ? "bg-teal" : "bg-navy/15",
        )}
      >
        <span
          aria-hidden="true"
          className={cn(
            "inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform duration-200",
            checked ? "translate-x-6" : "translate-x-1",
          )}
        />
      </button>
    </div>
  );
}

const rows: {
  key: keyof ShowcaseSettings;
  label: string;
  description: string;
}[] = [
  {
    key: "visible",
    label: "Show the showcase",
    description:
      "Displays the photo section on the homepage, directly below the trust bar.",
  },
  {
    key: "shuffle",
    label: "Auto-shuffle photos",
    description:
      "Rotates the large photo every few seconds. Visitors can still tap a thumbnail.",
  },
  {
    key: "zoom",
    label: "Subtle zoom",
    description:
      "Slowly breathes in and out on the large photo. Switched off automatically for visitors who prefer reduced motion.",
  },
];

/**
 * Admin → Settings card for the homepage photo showcase.
 *
 * The admin area has no backend yet, so the switches persist in localStorage and
 * broadcast a custom event that the website section listens for. The homepage in
 * this browser updates immediately; a site-wide default will ship with Supabase.
 */
export function ShowcaseSettingsCard() {
  const { settings, update } = useShowcaseSettings();

  return (
    <section className="mb-4 rounded-2xl border border-navy/5 bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-teal/10 text-teal">
            <Images className="h-4 w-4" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h2 className="text-base font-bold tracking-tight text-navy">
              Homepage showcase
            </h2>
            <p className="mt-1 text-sm leading-relaxed text-navy/60">
              Control the shop photo section on the homepage — the large
              feature photo, the auto-shuffle timing and the slow zoom.
            </p>
          </div>
        </div>

        <Link
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 rounded-full bg-navy/5 px-3 py-1.5 text-xs font-semibold text-navy transition-colors hover:bg-navy/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal focus-visible:ring-offset-2 focus-visible:ring-offset-white"
        >
          Preview homepage
          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>

      <div className="mt-4 space-y-2">
        {rows.map(({ key, label, description }) => (
          <SwitchRow
            key={key}
            label={label}
            description={description}
            checked={settings[key]}
            onChange={(next) => update({ [key]: next })}
          />
        ))}
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-navy/5 pt-4">
        <p className="text-xs leading-relaxed text-navy/40">
          Saved in this browser only — site-wide defaults arrive with Supabase.
        </p>

        <button
          type="button"
          onClick={() => update(defaultShowcaseSettings)}
          className="inline-flex items-center gap-1.5 rounded-full border border-navy/10 px-3 py-1.5 text-xs font-semibold text-navy/70 transition-colors hover:border-navy/20 hover:text-navy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal focus-visible:ring-offset-2 focus-visible:ring-offset-white"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          Reset to defaults
        </button>
      </div>
    </section>
  );
}
