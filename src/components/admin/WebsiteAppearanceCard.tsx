"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Palette, RotateCcw, Save } from "lucide-react";
import { Button } from "@/components/ui/Button";
import {
  applySiteTheme,
  parseSiteTheme,
  siteThemes,
  type SiteThemeId,
} from "@/lib/themes";
import { cn } from "@/lib/utils";

type SaveStatus =
  | { state: "idle" }
  | { state: "saving" }
  | { state: "saved" }
  | { state: "error"; message: string };

/**
 * Admin → Settings → "Website Appearance".
 *
 * Picking a theme re-skins the whole site immediately (the palettes are CSS
 * variables on `<html>`, see `globals.css`), then **Save** stores the choice in
 * `site_settings` through `/api/admin/theme` so every visitor gets it and the
 * `site-settings` cache is expired. "Discard" puts the saved theme back.
 */
export function WebsiteAppearanceCard({ theme }: { theme: string }) {
  const router = useRouter();
  const saved = parseSiteTheme(theme);
  const [selected, setSelected] = useState<SiteThemeId>(saved);
  const [status, setStatus] = useState<SaveStatus>({ state: "idle" });

  const dirty = selected !== saved;

  function preview(id: SiteThemeId) {
    setSelected(id);
    setStatus({ state: "idle" });
    applySiteTheme(id);
  }

  function discard() {
    setSelected(saved);
    setStatus({ state: "idle" });
    applySiteTheme(saved);
  }

  async function save() {
    setStatus({ state: "saving" });

    try {
      const response = await fetch("/api/admin/theme", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ theme: selected }),
      });

      if (!response.ok) {
        const result = (await response.json().catch(() => ({}))) as {
          error?: string;
        };

        setStatus({
          state: "error",
          message:
            result.error ??
            "Could not save the theme — the website is unchanged. Please try again.",
        });
        return;
      }

      applySiteTheme(selected);
      setStatus({ state: "saved" });
      router.refresh();
    } catch {
      setStatus({
        state: "error",
        message:
          "Could not reach the server — the theme was not saved. Check your connection and try again.",
      });
    }
  }

  return (
    <section className="mb-4 rounded-2xl border border-navy/5 bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-teal/10 text-teal">
            <Palette className="h-4 w-4" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h2 className="text-base font-bold tracking-tight text-navy">
              Website Appearance
            </h2>
            <p className="mt-1 max-w-2xl text-sm leading-relaxed text-navy/60">
              Four hand-picked colour themes for the website and this panel —
              buttons, links, headers, the sidebar and the page tint all follow
              the palette. Choosing one previews it instantly; Save makes it live
              for every visitor.
            </p>
          </div>
        </div>

        <p className="text-xs text-navy/45">
          Live: {siteThemes.find((option) => option.id === saved)?.name ?? "Classic"}
        </p>
      </div>

      <div
        role="radiogroup"
        aria-label="Website colour theme"
        className="mt-4 grid gap-3 sm:grid-cols-2"
      >
        {siteThemes.map((option) => {
          const isSelected = selected === option.id;
          const isSaved = saved === option.id;

          return (
            <button
              key={option.id}
              type="button"
              role="radio"
              aria-checked={isSelected}
              onClick={() => preview(option.id)}
              className={cn(
                "group flex items-start gap-3 rounded-xl border p-3 text-left transition-colors",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal focus-visible:ring-offset-2 focus-visible:ring-offset-white",
                isSelected
                  ? "border-teal bg-teal/[0.06]"
                  : "border-navy/10 bg-white hover:border-navy/20 hover:bg-navy/[0.02]",
              )}
            >
              <span
                aria-hidden="true"
                className="mt-0.5 flex h-12 w-12 shrink-0 overflow-hidden rounded-lg border border-navy/10 shadow-sm"
              >
                <span
                  className="h-full w-1/2"
                  style={{ backgroundColor: option.swatches.navy }}
                />
                <span className="flex h-full w-1/2 flex-col">
                  <span
                    className="h-1/2 w-full"
                    style={{ backgroundColor: option.swatches.primary }}
                  />
                  <span
                    className="h-1/2 w-full"
                    style={{ backgroundColor: option.swatches.accent }}
                  />
                </span>
              </span>

              <span className="min-w-0 flex-1">
                <span className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-bold text-navy">
                    {option.name}
                  </span>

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

                <span className="mt-1 block text-xs leading-relaxed text-navy/55">
                  {option.description}
                </span>
              </span>
            </button>
          );
        })}
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-navy/5 pt-4">
        <p className="text-xs leading-relaxed text-navy/40">
          {dirty
            ? "Preview only — save to publish this theme for everyone."
            : "Saved in site_settings (key “theme”), so every visitor gets the same palette."}
        </p>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={discard}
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
            {status.state === "saving" ? "Saving…" : "Save theme"}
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
          Saved — the website is now using this theme for every visitor.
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
