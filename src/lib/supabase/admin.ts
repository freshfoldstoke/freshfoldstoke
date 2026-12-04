import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import {
  getSupabaseServiceRoleKey,
  getSupabaseUrl,
  isSupabaseAdminConfigured,
} from "./config";

/**
 * Server-only Supabase client using the service-role key — it bypasses RLS.
 *
 * Import this ONLY from server code (Route Handlers, Server Actions, Server
 * Components). The admin area is protected by `src/proxy.ts`, and the enquiry
 * route handler validates every payload with zod before writing.
 *
 * Returns `null` when the key is not configured so callers can degrade to
 * sample data instead of throwing.
 */
export function createAdminSupabaseClient(): SupabaseClient | null {
  const url = getSupabaseUrl();
  const serviceRoleKey = getSupabaseServiceRoleKey();

  if (!url || !serviceRoleKey) return null;

  return createClient(url, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export { isSupabaseAdminConfigured };
