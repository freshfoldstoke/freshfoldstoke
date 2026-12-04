"use client";

import { createBrowserClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";
import { getSupabaseAnonKey, getSupabaseUrl } from "./config";

/**
 * Browser Supabase client (publishable key) backed by cookies through
 * `@supabase/ssr`.
 *
 * Cookies are what let `src/proxy.ts` see the signed-in session, so the admin
 * login form and the sign-out button both use this client.
 *
 * Created lazily and returns `null` when the project is not configured yet, so
 * the UI can show a "not configured" message instead of crashing.
 */
let browserClient: SupabaseClient | null = null;

export function getSupabaseBrowserClient(): SupabaseClient | null {
  if (browserClient) return browserClient;

  const url = getSupabaseUrl();
  const anonKey = getSupabaseAnonKey();

  if (!url || !anonKey) return null;

  browserClient = createBrowserClient(url, anonKey);
  return browserClient;
}

