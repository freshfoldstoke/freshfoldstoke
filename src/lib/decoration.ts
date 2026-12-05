/**
 * Website "Decoration" switch.
 *
 * Admin → Settings → "Website Decoration" stores one `site_settings` row (key
 * `decoration`) with the value `on` or `off`. The website layout turns that into
 * `<div class="ff-site" data-decoration="on|off">`, and every premium background
 * in `src/app/globals.css` is scoped under `[data-decoration="on"]` — so with
 * the switch off (the default) the website renders exactly as it always has,
 * and the admin panel is never affected either way.
 *
 * Only values that clearly mean "on" enable the decoration; a missing row, an
 * empty value or a typo keeps the plain design instead of half-applying it.
 */

/** `site_settings` key that stores the decoration switch. */
export const SITE_DECORATION_KEY = "decoration";

export const SITE_DECORATION_ON = "on";
export const SITE_DECORATION_OFF = "off";

export type SiteDecorationValue =
  | typeof SITE_DECORATION_ON
  | typeof SITE_DECORATION_OFF;

/** Default is OFF — the premium skin is strictly opt-in. */
export const defaultSiteDecoration: SiteDecorationValue = SITE_DECORATION_OFF;

const ENABLED_VALUES = new Set(["on", "true", "1", "yes", "enabled"]);

/** True when a stored value means "decoration is on". */
export function isSiteDecorationOn(value: unknown): boolean {
  return (
    typeof value === "string" && ENABLED_VALUES.has(value.trim().toLowerCase())
  );
}

/** Value for the `data-decoration` attribute, falling back to `off`. */
export function parseSiteDecoration(value: unknown): SiteDecorationValue {
  return isSiteDecorationOn(value) ? SITE_DECORATION_ON : SITE_DECORATION_OFF;
}

/** The exact string written to `site_settings` when the admin saves. */
export function serialiseSiteDecoration(enabled: boolean): SiteDecorationValue {
  return enabled ? SITE_DECORATION_ON : SITE_DECORATION_OFF;
}
