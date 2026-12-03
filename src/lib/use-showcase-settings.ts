"use client";

import { useCallback, useSyncExternalStore } from "react";
import {
  getShowcaseSettingsServerSnapshot,
  getShowcaseSettingsSnapshot,
  subscribeToShowcaseStore,
  writeShowcaseSettings,
  type ShowcaseSettings,
} from "./showcase-settings";

/**
 * Shared showcase preferences hook.
 *
 * Reads the localStorage-backed store through `useSyncExternalStore`, so the
 * server render and the first client render both use the defaults and the real
 * values arrive immediately afterwards (no hydration mismatch).
 */
export function useShowcaseSettings() {
  const settings = useSyncExternalStore(
    subscribeToShowcaseStore,
    getShowcaseSettingsSnapshot,
    getShowcaseSettingsServerSnapshot,
  );

  const update = useCallback((patch: Partial<ShowcaseSettings>) => {
    writeShowcaseSettings(patch);
  }, []);

  return { settings, update };
}
