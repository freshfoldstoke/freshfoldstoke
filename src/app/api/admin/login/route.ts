import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { getSupabaseAnonKey, getSupabaseUrl } from "@/lib/supabase/config";

/**
 * `POST /api/admin/login` — email + password sign-in.
 *
 * The form on `/admin/login` posts here directly, so the screen works with or
 * without JavaScript and the Supabase URL / publishable key never reach the
 * browser. The session is written to cookies by `@supabase/ssr`, which is what
 * `src/proxy.ts` reads to unlock `/admin`.
 */
function backToLogin(request: NextRequest, reason: string) {
  return NextResponse.redirect(
    new URL(`/admin/login?error=${reason}`, request.url),
    { status: 303 },
  );
}

export async function POST(request: NextRequest) {
  const form = await request.formData();
  const email = String(form.get("email") ?? "").trim();
  const password = String(form.get("password") ?? "");

  if (!email || !password) {
    return backToLogin(request, "missing");
  }

  const url = getSupabaseUrl();
  const anonKey = getSupabaseAnonKey();

  if (!url || !anonKey) {
    console.error(
      "[admin] Cannot sign in: SUPABASE_URL / SUPABASE_ANON_KEY are not set.",
    );
    return backToLogin(request, "config");
  }

  const pendingCookies: {
    name: string;
    value: string;
    options: CookieOptions;
  }[] = [];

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

  const { error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) {
    console.warn("[admin] Sign-in rejected:", error.message);
    return backToLogin(request, "invalid");
  }

  const response = NextResponse.redirect(new URL("/admin", request.url), {
    status: 303,
  });

  for (const { name, value, options } of pendingCookies) {
    response.cookies.set(name, value, options);
  }

  return response;
}
