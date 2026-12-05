/**
 * Website colour themes.
 *
 * Admin → Settings → "Website Appearance" picks one of these, it is stored as a
 * single `site_settings` row (key `theme`) and the root layout puts it on
 * `<html data-theme="…">`. The palettes themselves live in `src/app/globals.css`
 * as CSS variables (`--ff-*`), so the whole site — website *and* admin panel —
 * re-skins instantly without a rebuild.
 *
 * Keep this list and the `[data-theme="…"]` blocks in `globals.css` in step: the
 * ids here are the only values the API will accept.
 */

/** `site_settings` key that stores the active theme. */
export const SITE_THEME_KEY = "theme";

export const siteThemeIds = ["classic", "emerald", "sunset", "royal"] as const;

export type SiteThemeId = (typeof siteThemeIds)[number];

export const defaultSiteThemeId: SiteThemeId = "classic";

export interface SiteTheme {
  id: SiteThemeId;
  /** Name shown on the picker. */
  name: string;
  /** One-line description shown under the name. */
  description: string;
  /** Swatch colours for the preview strip (must match `globals.css`). */
  swatches: {
    /** Page background. */
    bg: string;
    /** Dark ink + sidebar; also the theme card's "ink" dot. */
    navy: string;
    /** Primary action colour (buttons, links, focus rings). */
    primary: string;
    /** Secondary accent (status pills, highlights). */
    accent: string;
  };
}

export const siteThemes: readonly SiteTheme[] = [
  {
    id: "classic",
    name: "Classic",
    description: "Navy ink with the original FreshFold blue and a sage accent.",
    swatches: {
      bg: "#f8f9fa",
      navy: "#1c2a38",
      primary: "#4a90e2",
      accent: "#8a9a5b",
    },
  },
  {
    id: "emerald",
    name: "Emerald",
    description: "Deep forest ink, emerald buttons and a warm gold accent.",
    swatches: {
      bg: "#f6faf8",
      navy: "#10241c",
      primary: "#0f9f6e",
      accent: "#b58a3c",
    },
  },
  {
    id: "sunset",
    name: "Sunset",
    description: "Warm brown ink with burnt-orange buttons and a teal accent.",
    swatches: {
      bg: "#fdf7f2",
      navy: "#2b1a12",
      primary: "#e2632a",
      accent: "#0f766e",
    },
  },
  {
    id: "royal",
    name: "Royal",
    description: "Plum ink, royal-violet buttons and a jade accent.",
    swatches: {
      bg: "#f9f7fd",
      navy: "#1d1230",
      primary: "#7c3aed",
      accent: "#0e9488",
    },
  },
];

/** Narrow an untrusted value (bad row, old id) to a theme we ship. */
export function isSiteThemeId(value: unknown): value is SiteThemeId {
  return (
    typeof value === "string" &&
    (siteThemeIds as readonly string[]).includes(value)
  );
}

/** Theme id from `site_settings`, falling back to Classic. */
export function parseSiteTheme(value: unknown): SiteThemeId {
  return isSiteThemeId(value) ? value : defaultSiteThemeId;
}

/** The full definition for a stored value (never `undefined`). */
export function getSiteTheme(value: unknown): SiteTheme {
  const id = parseSiteTheme(value);
  return siteThemes.find((theme) => theme.id === id) ?? siteThemes[0];
}

/**
 * Apply a theme in the browser — used by the picker so the admin sees the change
 * before saving. The server sets the same attribute for every visitor.
 */
export function applySiteTheme(id: SiteThemeId): void {
  if (typeof document === "undefined") return;

  document.documentElement.dataset.theme = id;
}
