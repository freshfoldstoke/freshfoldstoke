"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, RotateCcw, Save } from "lucide-react";
import { Button } from "@/components/ui/Button";
import {
  getSiteDecoration,
  parseSiteDecoration,
  siteDecorations,
  type SiteDecorationId,
} from "@/lib/decoration";
import { cn } from "@/lib/utils";

type SaveStatus =
  | { state: "idle" }
  | { state: "saving" }
  | { state: "saved" }
  | { state: "error"; message: string };

/**
 * Miniature of each look, drawn with plain CSS.
 *
 * The real skins live in `globals.css` and are keyed off classes on the website
 * wrapper, so the panel cannot preview them live — these thumbnails show the
 * shop what to expect: header, hero headline and the two buttons.
 */
function DecorationPreview({ id }: { id: SiteDecorationId }) {
  if (id === "modern") {
    return (
      <span className="relative block h-20 w-full overflow-hidden rounded-lg border border-navy/15">
        <span
          aria-hidden="true"
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage:
              "linear-gradient(180deg, rgba(255,255,255,0.55) 0%, rgba(255,255,255,0.3) 100%), url('/BG.png')",
          }}
        />
        <span className="relative flex h-full flex-col justify-between p-2">
          <span className="flex items-center justify-between gap-1">
            <span className="h-2.5 w-7 rounded-sm bg-white/85" />
            <span className="flex items-center gap-1">
              <span className="h-1.5 w-3 rounded-full bg-[#16232f]" />
              <span className="h-1.5 w-3.5 rounded-full bg-[#16232f]" />
              <span className="h-2 w-6 rounded-full bg-[#16232f]" />
            </span>
          </span>
          <span className="space-y-1">
            <span className="block h-1.5 w-3/4 rounded-full bg-navy/55" />
            <span className="block h-1.5 w-1/2 rounded-full bg-navy/35" />
          </span>
          <span className="flex items-center gap-1">
            <span className="h-2.5 w-9 rounded-full bg-[#16232f]" />
            <span className="h-2.5 w-9 rounded-full bg-[#16232f]/85 ring-1 ring-white/70" />
          </span>
        </span>
      </span>
    );
  }

  const isCurrent = id === "current";

  return (
    <span
      className={cn(
        "relative block h-20 w-full overflow-hidden rounded-lg border",
        isCurrent ? "border-sky-700/20" : "border-navy/10",
      )}
      style={{
        backgroundImage: isCurrent
          ? "radial-gradient(circle at 82% 18%, rgba(255,255,255,0.9) 0 4px, transparent 5px), radial-gradient(circle at 24% 74%, rgba(255,255,255,0.8) 0 3px, transparent 4px), linear-gradient(180deg, #eaf9fe 0%, #c6e9f7 100%)"
          : "linear-gradient(180deg, #ffffff 0%, #f7fafc 100%)",
      }}
    >
      <span className="relative flex h-full flex-col justify-between p-2">
        <span className="flex items-center justify-between gap-1">
          <span
            className={cn(
              "h-2.5 w-7 rounded-sm",
              isCurrent ? "bg-white" : "bg-navy/10",
            )}
          />
          <span className="flex items-center gap-1">
            <span
              className={cn(
                "h-1.5 w-3 rounded-full",
                isCurrent ? "bg-teal/40" : "bg-navy/20",
              )}
            />
            <span
              className={cn(
                "h-1.5 w-3.5 rounded-full",
                isCurrent ? "bg-teal/40" : "bg-navy/20",
              )}
            />
            <span className="h-2 w-6 rounded-full bg-teal" />
          </span>
        </span>
        <span className="space-y-1">
          <span
            className={cn(
              "block h-1.5 w-3/4 rounded-full",
              isCurrent ? "bg-navy/60" : "bg-navy/45",
            )}
          />
          <span className="block h-1.5 w-1/2 rounded-full bg-navy/25" />
        </span>
        <span className="flex items-center gap-1">
          <span className="h-2.5 w-9 rounded-full bg-teal" />
          <span className="h-2.5 w-9 rounded-full bg-navy" />
        </span>
      </span>
    </span>
  );
}

/**
 * Admin → Web Decoration (`/admin/decoration`).
 *
 * Picking one of the three looks stores `white` | `current` | `modern` in
 * `site_settings` (key `decoration`) through `/api/admin/decoration`, which also
 * expires the `site-settings` cache tag — so the public site repaints on the
 * very next request. "Discard" goes back to the look that is live now.
 */
export function WebDecorationPicker({ decoration }: { decoration: string }) {
  const router = useRouter();
  const saved = parseSiteDecoration(decoration);
  const [selected, setSelected] = useState<SiteDecorationId>(saved);
  const [status, setStatus] = useState<SaveStatus>({ state: "idle" });

  const dirty = selected !== saved;
  const live = getSiteDecoration(saved);

  async function save() {
    setStatus({ state: "saving" });

    try {
      const response = await fetch("/api/admin/decoration", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ decoration: selected }),
      });

      if (!response.ok) {
        const result = (await response.json().catch(() => ({}))) as {
          error?: string;
        };

        setStatus({
          state: "error",
          message:
            result.error ??
            "Could not save the decoration — the website is unchanged. Please try again.",
        });
        return;
      }

      setStatus({ state: "saved" });
      router.refresh();
    } catch {
      setStatus({
        state: "error",
        message:
          "Could not reach the server — the decoration was not saved. Check your connection and try again.",
      });
    }
  }

  return (
    <section className="rounded-2xl border border-navy/5 bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-base font-bold tracking-tight text-navy">
            Choose a decoration
          </h2>
          <p className="mt-1 max-w-2xl text-sm leading-relaxed text-navy/60">
            Three finished looks for the public website. White is the plain
            design, Current is the light-blue premium skin, and Modern puts the
            water photo behind the header and hero with dark buttons. Saving
            repaints the live site within seconds.
          </p>
        </div>

        <p className="text-xs text-navy/45">Live: {live.name}</p>
      </div>

      <div
        role="radiogroup"
        aria-label="Website decoration"
        className="mt-4 grid gap-3 sm:grid-cols-3"
      >
        {siteDecorations.map((option) => {
          const isSelected = selected === option.id;
          const isSaved = saved === option.id;

          return (
            <button
              key={option.id}
              type="button"
              role="radio"
              aria-checked={isSelected}
              onClick={() => {
                setSelected(option.id);
                setStatus({ state: "idle" });
              }}
              className={cn(
                "flex flex-col rounded-xl border p-3 text-left transition-colors",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal focus-visible:ring-offset-2 focus-visible:ring-offset-white",
                isSelected
                  ? "border-teal bg-teal/[0.06]"
                  : "border-navy/10 bg-white hover:border-navy/20 hover:bg-navy/[0.02]",
              )}
            >
              <DecorationPreview id={option.id} />

              <span className="mt-3 flex flex-wrap items-center gap-2">
                <span className="text-sm font-bold text-navy">{option.name}</span>

                {isSaved ? (
                  <span className="rounded-full bg-navy/5 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-navy/50">
                    In use
                  </span>
                ) : null}

                {isSelected ? (
                  <CheckCircle2
                    className="h-4 w-4 shrink-0 text-teal"
                    aria-hidden="true"
                  />
                ) : null}
              </span>

              <span className="mt-0.5 block text-xs font-medium text-navy/60">
                {option.summary}
              </span>
              <span className="mt-1.5 block text-xs leading-relaxed text-navy/50">
                {option.description}
              </span>
            </button>
          );
        })}
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-navy/5 pt-4">
        <p className="text-xs leading-relaxed text-navy/40">
          {dirty
            ? "Not published yet — save to switch the website to this look."
            : "Saved in site_settings (key “decoration”), so every visitor gets the same look."}
        </p>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setSelected(saved);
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
          Saved — the website is now using {getSiteDecoration(selected).name}{" "}
          for every visitor.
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

