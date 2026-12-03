import { createClient, type SupabaseClient } from "@supabase/supabase-js";

/**
 * Browser Supabase client (uses the public anon key).
 * Created lazily so the app still boots when env vars are not set yet.
 */
let browserClient: SupabaseClient | null = null;

export function getSupabaseBrowserClient(): SupabaseClient {
  if (browserClient) return browserClient;

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !anonKey) {
    throw new Error(
      "Missing NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_ANON_KEY env vars.",
    );
  }

  browserClient = createClient(url, anonKey);
  return browserClient;
}
