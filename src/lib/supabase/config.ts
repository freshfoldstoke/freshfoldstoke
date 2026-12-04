/**
 * Supabase environment configuration.
 *
 * Every value is read lazily so a missing key never crashes a build — callers
 * check for `null` and fall back to sample data instead.
 */

/** Project URL, e.g. https://abcdefghijkl.supabase.co */
export function getSupabaseUrl(): string | null {
  return process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() || null;
}

/** Public (publishable / anon) key — safe to ship to the browser. */
export function getSupabaseAnonKey(): string | null {
  return process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() || null;
}

/** Service-role key — server only. Never import where it can reach a browser. */
export function getSupabaseServiceRoleKey(): string | null {
  return process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() || null;
}

/** True when the public URL + publishable key are both present. */
export function isSupabaseConfigured(): boolean {
  return Boolean(getSupabaseUrl() && getSupabaseAnonKey());
}

/** True when the project can also read/write with the service-role key. */
export function isSupabaseAdminConfigured(): boolean {
  return Boolean(getSupabaseUrl() && getSupabaseServiceRoleKey());
}
