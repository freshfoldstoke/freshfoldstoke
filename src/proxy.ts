import type { NextRequest } from "next/server";
import { updateAdminSession } from "@/lib/supabase/proxy";

/**
 * Next.js 16 proxy (the renamed middleware): runs before every `/admin`
 * request, refreshes the Supabase session cookie and redirects signed-out
 * visitors to `/admin/login`.
 */
export async function proxy(request: NextRequest) {
  return updateAdminSession(request);
}

export const config = {
  matcher: ["/admin", "/admin/:path*"],
};
