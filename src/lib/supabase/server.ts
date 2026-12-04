import { createServerClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { getSupabaseAnonKey, getSupabaseUrl } from "./config";

/**
 * Cookie-bound Supabase client for Server Components and Server Actions.
 *
 * The session cookie is written by the `signInAdmin` Server Action and
 * refreshed by `src/proxy.ts`, so server code can always ask "who is signed
 * in?". Returns `null` when the project is not configured yet.
 */
export async function createSupabaseServerClient(): Promise<SupabaseClient | null> {
  const url = getSupabaseUrl();
  const anonKey = getSupabaseAnonKey();

  if (!url || !anonKey) return null;

  const cookieStore = await cookies();

  return createServerClient(url, anonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          for (const { name, value, options } of cookiesToSet) {
            cookieStore.set(name, value, options);
          }
        } catch {
          // Called while rendering a Server Component, where cookies are
          // read-only. `src/proxy.ts` refreshes the session cookie instead.
        }
      },
    },
  });
}

/** The signed-in Supabase user, or `null` when signed out / not configured. */
export async function getAdminUser() {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return null;

  try {
    const { data } = await supabase.auth.getUser();
    return data.user ?? null;
  } catch (cause) {
    console.error("[supabase] Could not read the current user:", cause);
    return null;
  }
}

