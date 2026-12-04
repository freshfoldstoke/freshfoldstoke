import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { getSupabaseAnonKey, getSupabaseUrl } from "@/lib/supabase/config";

/**
 * `POST /api/admin/logout` — clears the Supabase session cookie.
 *
 * Posted from the sign-out button in `src/components/admin/AdminTopbar.tsx`.
 * Falls back to a plain redirect if the project is not configured, so the
 * visitor still lands back on the sign-in screen.
 */
export async function POST(request: NextRequest) {
  const url = getSupabaseUrl();
  const anonKey = getSupabaseAnonKey();

  const pendingCookies: {
    name: string;
    value: string;
    options: CookieOptions;
  }[] = [];

  if (url && anonKey) {
    const supabase = createServerClient(url, anonKey, {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          pendingCookies.push(...cookiesToSet);
        },
      },
    });

    const { error } = await supabase.auth.signOut();

    if (error) {
      console.error("[admin] Could not sign out:", error.message);
    }
  }

  const response = NextResponse.redirect(
    new URL("/admin/login", request.url),
    { status: 303 },
  );

  for (const { name, value, options } of pendingCookies) {
    response.cookies.set(name, value, options);
  }

  // Belt and braces: make sure no stale session cookie survives the redirect.
  for (const cookie of request.cookies.getAll()) {
    if (cookie.name.startsWith("sb-")) {
      response.cookies.delete(cookie.name);
    }
  }

  return response;
}
