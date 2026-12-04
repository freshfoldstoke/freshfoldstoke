/**
 * Supabase environment configuration.
 *
 * Every value is read lazily so a missing key never crashes a build — callers
 * check for `null` and fall back to sample data instead.
 *
 * The variables are deliberately **server-side only** (`SUPABASE_URL`,
 * `SUPABASE_ANON_KEY`), so nothing needs a `NEXT_PUBLIC_` prefix. All Supabase
 * access — public page reads, the admin panel and the auth session — happens on
 * the server (Server Components, Server Actions and `src/proxy.ts`), and the
 * browser only ever sees the session cookie.
 *
 * The legacy `NEXT_PUBLIC_*` names are still accepted as a fallback so older
 * deployments keep working.
 */

/** Project URL, e.g. https://abcdefghijkl.supabase.co */
export function getSupabaseUrl(): string | null {
  return (
    process.env.SUPABASE_URL?.trim() ||
    process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() ||
    null
  );
}

/** Publishable (anon) key — used for RLS-scoped reads and the auth session. */
export function getSupabaseAnonKey(): string | null {
  return (
    process.env.SUPABASE_ANON_KEY?.trim() ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() ||
    null
  );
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
