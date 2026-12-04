import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { getSupabaseAnonKey, getSupabaseUrl, isSupabaseConfigured } from "./config";

/** The only /admin route that is reachable while signed out. */
export const ADMIN_LOGIN_PATH = "/admin/login";
/** Where a signed-in admin lands. */
const ADMIN_HOME_PATH = "/admin";

/** Copy cookies (and any cache headers) from the refreshed session response. */
function carryCookies(
  from: NextResponse,
  to: NextResponse,
  headers: Record<string, string> = {},
) {
  for (const cookie of from.cookies.getAll()) {
    to.cookies.set(cookie);
  }

  for (const [key, value] of Object.entries(headers)) {
    to.headers.set(key, value);
  }

  return to;
}

/**
 * Refresh the Supabase session cookie and gate the admin area.
 *
 * Called from `src/proxy.ts` for every `/admin` request:
 *  - signed out + any admin page  → redirect to /admin/login
 *  - signed in  + /admin/login    → redirect to /admin
 *
 * When Supabase is not configured yet the request is left untouched so the
 * panel still renders its sample data.
 */
export async function updateAdminSession(
  request: NextRequest,
): Promise<NextResponse> {
  const url = getSupabaseUrl();
  const anonKey = getSupabaseAnonKey();

  let response = NextResponse.next({ request });

  if (!url || !anonKey) {
    if (!isSupabaseConfigured()) {
      console.warn(
        "[proxy] Supabase is not configured — the admin area is unprotected and shows sample data.",
      );
    }
    return response;
  }

  let refreshHeaders: Record<string, string> = {};

  const supabase = createServerClient(url, anonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet, headers) {
        for (const { name, value } of cookiesToSet) {
          request.cookies.set(name, value);
        }

        response = NextResponse.next({ request });

        for (const { name, value, options } of cookiesToSet) {
          response.cookies.set(name, value, options);
        }

        refreshHeaders = { ...refreshHeaders, ...headers };
      },
    },
  });

  let isSignedIn = false;

  try {
    const { data } = await supabase.auth.getUser();
    isSignedIn = Boolean(data.user);
  } catch (cause) {
    // Network hiccup or bad key: never lock the client out of their own panel.
    console.error("[proxy] Could not verify the Supabase session:", cause);
    return response;
  }

  const { pathname } = request.nextUrl;
  const isLoginPage = pathname === ADMIN_LOGIN_PATH;

  if (!isSignedIn && !isLoginPage) {
    const redirectUrl = request.nextUrl.clone();
    redirectUrl.pathname = ADMIN_LOGIN_PATH;
    redirectUrl.search = "";
    return carryCookies(response, NextResponse.redirect(redirectUrl), refreshHeaders);
  }

  if (isSignedIn && isLoginPage) {
    const redirectUrl = request.nextUrl.clone();
    redirectUrl.pathname = ADMIN_HOME_PATH;
    redirectUrl.search = "";
    return carryCookies(response, NextResponse.redirect(redirectUrl), refreshHeaders);
  }

  return response;
}
