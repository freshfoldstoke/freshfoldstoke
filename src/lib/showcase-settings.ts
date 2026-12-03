/**
 * Homepage photo showcase preferences.
 *
 * The admin panel and the public website are separate React trees and the admin
 * area is still a front-end preview (no backend yet), so the three showcase
 * switches are persisted in `localStorage` and broadcast with a custom event.
 * That means a change applies instantly in the browser that made it (and in any
 * other tab of the same browser) — it is not site-wide until the settings move
 * to Supabase. Only the read/write helpers below would need to change then.
 */

export interface ShowcaseSettings {
  /** Show the photo showcase section on the homepage. */
  visible: boolean;
  /** Subtle Ken-Burns style zoom on the large photo. */
  zoom: boolean;
  /** Rotate the large photo every few seconds. */
  shuffle: boolean;
}

export const SHOWCASE_STORAGE_KEY = "freshfold:showcase-settings";
export const SHOWCASE_SETTINGS_EVENT = "freshfold:showcase-settings-change";

export const defaultShowcaseSettings: ShowcaseSettings = {
  visible: true,
  zoom: true,
  shuffle: true,
};

const pickBoolean = (value: unknown, fallback: boolean) =>
  typeof value === "boolean" ? value : fallback;

/** Coerce anything (bad JSON, older shapes) into a complete settings object. */
export function normaliseShowcaseSettings(input: unknown): ShowcaseSettings {
  if (!input || typeof input !== "object") return { ...defaultShowcaseSettings };

  const raw = input as Partial<Record<keyof ShowcaseSettings, unknown>>;

  return {
    visible: pickBoolean(raw.visible, defaultShowcaseSettings.visible),
    zoom: pickBoolean(raw.zoom, defaultShowcaseSettings.zoom),
    shuffle: pickBoolean(raw.shuffle, defaultShowcaseSettings.shuffle),
  };
}

/** Read the stored settings — safe on the server and in private-mode browsers. */
export function readShowcaseSettings(): ShowcaseSettings {
  if (typeof window === "undefined") return { ...defaultShowcaseSettings };

  try {
    const stored = window.localStorage.getItem(SHOWCASE_STORAGE_KEY);
    if (!stored) return { ...defaultShowcaseSettings };
    return normaliseShowcaseSettings(JSON.parse(stored));
  } catch {
    return { ...defaultShowcaseSettings };
  }
}

/** Merge a patch into the stored settings, persist it and notify listeners. */
export function writeShowcaseSettings(
  patch: Partial<ShowcaseSettings>,
): ShowcaseSettings {
  const next = normaliseShowcaseSettings({
    ...readShowcaseSettings(),
    ...patch,
  });

  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(SHOWCASE_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Storage can be blocked (private mode) — the current tab still updates.
    }

    window.dispatchEvent(new Event(SHOWCASE_SETTINGS_EVENT));
  }

  return next;
}

/**
 * Listen for changes from the admin panel in this tab (custom event) and from
 * other tabs of the same browser (`storage` event). Returns an unsubscribe fn.
 */
export function subscribeToShowcaseSettings(
  listener: (settings: ShowcaseSettings) => void,
): () => void {
  if (typeof window === "undefined") return () => {};

  const handleChange = () => listener(readShowcaseSettings());

  const handleStorage = (event: StorageEvent) => {
    if (event.key && event.key !== SHOWCASE_STORAGE_KEY) return;
    handleChange();
  };

  window.addEventListener(SHOWCASE_SETTINGS_EVENT, handleChange);
  window.addEventListener("storage", handleStorage);

  return () => {
    window.removeEventListener(SHOWCASE_SETTINGS_EVENT, handleChange);
    window.removeEventListener("storage", handleStorage);
  };
}

// --- useSyncExternalStore plumbing -------------------------------------------
// React requires the snapshot to be referentially stable until the store really
// changes, so the parsed value is cached against the raw stored string.

let cachedRaw: string | null = null;
let cachedSettings: ShowcaseSettings = defaultShowcaseSettings;

function readRaw(): string | null {
  try {
    return window.localStorage.getItem(SHOWCASE_STORAGE_KEY);
  } catch {
    return null;
  }
}

/** Stable settings snapshot for `useSyncExternalStore`. */
export function getShowcaseSettingsSnapshot(): ShowcaseSettings {
  if (typeof window === "undefined") return defaultShowcaseSettings;

  const raw = readRaw();
  if (raw === null) return defaultShowcaseSettings;
  if (raw === cachedRaw) return cachedSettings;

  cachedRaw = raw;

  try {
    cachedSettings = normaliseShowcaseSettings(JSON.parse(raw));
  } catch {
    cachedSettings = defaultShowcaseSettings;
  }

  return cachedSettings;
}

/** Stable server snapshot (also used for the very first client render). */
export function getShowcaseSettingsServerSnapshot(): ShowcaseSettings {
  return defaultShowcaseSettings;
}

/** Subscribe/unsubscribe adapter for `useSyncExternalStore`. */
export function subscribeToShowcaseStore(onStoreChange: () => void): () => void {
  return subscribeToShowcaseSettings(() => onStoreChange());
}
