import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { getSupabaseAnonKey, getSupabaseUrl } from "./config";

/**
 * Anonymous Supabase client for public website reads (rows are limited by the
 * Row Level Security policies in `supabase/schema.sql`).
 *
 * Returns `null` when the project is not configured yet so the callers can fall
 * back to the sample content in `src/lib/data.ts`.
 */
export function createPublicSupabaseClient(): SupabaseClient | null {
  const url = getSupabaseUrl();
  const anonKey = getSupabaseAnonKey();

  if (!url || !anonKey) return null;

  return createClient(url, anonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
