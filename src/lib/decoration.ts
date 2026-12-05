/**
 * Website "Web Decoration" — the three looks the shop can pick.
 *
 * Admin → Web Decoration (`/admin/decoration`) stores one `site_settings` row
 * (key `decoration`) with one of these ids:
 *
 *   white    — the plain white / off-white site. **Default.**
 *   current  — the light-blue premium skin (aqua gradients, bubbles, plants).
 *   modern   — the new theme: `public/BG.png` behind the header and hero, a
 *              light white/blue veil so the copy stays readable, dark nav pills
 *              with a blue underline + soft ring on hover, dark hero buttons
 *              and a larger logo that beats like a heart on hover.
 *
 * `src/app/(website)/layout.tsx` turns the stored id into
 * `<div class="ff-site …" data-decoration="white|current|modern">` plus the
 * `ff-deco` / `ff-deco-modern` classes, and every premium rule in
 * `src/app/globals.css` is scoped under those classes. So `white` renders the
 * site exactly as it always has, and the admin panel — which lives outside this
 * layout — is never decorated.
 *
 * Keep this list and the `.ff-deco` blocks in `globals.css` in step: the ids
 * here are the only values the API will accept.
 */

/** `site_settings` key that stores the active look. */
export const SITE_DECORATION_KEY = "decoration";

export const siteDecorationIds = ["white", "current", "modern"] as const;

export type SiteDecorationId = (typeof siteDecorationIds)[number];

/** Plain white is the default — the branded skins are strictly opt-in. */
export const defaultSiteDecorationId: SiteDecorationId = "white";

export interface SiteDecoration {
  id: SiteDecorationId;
  /** Name shown on the picker card. */
  name: string;
  /** One line under the name. */
  summary: string;
  /** Longer explanation shown in the card body. */
  description: string;
}

export const siteDecorations: readonly SiteDecoration[] = [
  {
    id: "white",
    name: "White",
    summary: "Default — simple white / off-white",
    description:
      "The clean white design the website uses today: off-white bands, flat cards and the original teal buttons. Nothing decorative is loaded.",
  },
  {
    id: "current",
    name: "Current",
    summary: "Light-blue premium skin",
    description:
      "Aqua gradients behind the header and hero, soft bubbles and plants, light-blue wave bands, blue-accented cards and a deep navy/teal footer.",
  },
  {
    id: "modern",
    name: "Modern",
    summary: "New — photo background and dark buttons",
    description:
      "The BG.png water photo behind the header and hero with a light veil over the copy, dark charcoal nav pills with a blue underline and ring on hover, dark View Prices / Get Directions buttons and a larger logo that beats on hover.",
  },
];

/** Narrow an untrusted value (bad row, old id) to a look we ship. */
export function isSiteDecorationId(value: unknown): value is SiteDecorationId {
  return (
    typeof value === "string" &&
    (siteDecorationIds as readonly string[]).includes(value)
  );
}

/**
 * Values written by the earlier on/off "Website Decoration" switch.
 *
 * A site that already had the premium skin switched on must keep it after the
 * upgrade, so `on` resolves to `current`; `off`/`false` resolve to `white` via
 * {@link parseSiteDecoration}.
 */
const LEGACY_ON_VALUES = new Set(["on", "true", "1", "yes", "enabled"]);

/** Look id from `site_settings`, falling back to White. */
export function parseSiteDecoration(value: unknown): SiteDecorationId {
  if (isSiteDecorationId(value)) return value;

  if (typeof value === "string" && LEGACY_ON_VALUES.has(value.trim().toLowerCase())) {
    return "current";
  }

  return defaultSiteDecorationId;
}

/** The full definition for a stored value (never `undefined`). */
export function getSiteDecoration(value: unknown): SiteDecoration {
  const id = parseSiteDecoration(value);
  return siteDecorations.find((look) => look.id === id) ?? siteDecorations[0];
}

/**
 * Classes put on the website wrapper (`src/app/(website)/layout.tsx`).
 *
 * `ff-deco` switches on the shared premium skin, `ff-deco-modern` layers the
 * Modern theme on top of it. White adds nothing at all, so the default look
 * stays byte-identical to the undecorated site.
 */
export function siteDecorationClassName(id: SiteDecorationId): string {
  if (id === "modern") return "ff-deco ff-deco-modern";
  if (id === "current") return "ff-deco";
  return "";
}
