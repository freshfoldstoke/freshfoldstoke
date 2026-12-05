import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { saveSiteSetting } from "@/lib/queries";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { getAdminUser } from "@/lib/supabase/server";
import { SITE_THEME_KEY } from "@/lib/themes";
import { siteThemeUpdateSchema } from "@/lib/validation";

/**
 * `POST /api/admin/theme` — saves the website colour theme.
 *
 * Posted by `WebsiteAppearanceCard` in Admin → Settings → "Website Appearance".
 * One row in `site_settings` (key `theme`), which the root layout turns into
 * `<html data-theme="…">`; the palettes are CSS variables in `globals.css`, so
 * nothing has to be rebuilt when the shop picks Emerald, Sunset or Royal.
 *
 * The `site-settings` cache tag is expired immediately (`{ expire: 0 }`) so the
 * next request — website or admin panel — already renders in the new palette.
 */
export async function POST(request: Request) {
  if (isSupabaseConfigured()) {
    const user = await getAdminUser();

    if (!user) {
      return NextResponse.json(
        { error: "Your session has expired — please sign in again." },
        { status: 401 },
      );
    }
  }

  let payload: unknown;

  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const parsed = siteThemeUpdateSchema.safeParse(payload);

  if (!parsed.success) {
    return NextResponse.json(
      { error: "That theme is not available — pick one of the four options." },
      { status: 400 },
    );
  }

  const saved = await saveSiteSetting(SITE_THEME_KEY, parsed.data.theme);

  if (!saved) {
    return NextResponse.json(
      {
        error:
          "Could not save the theme — the website is unchanged. Please try again.",
      },
      { status: 502 },
    );
  }

  revalidateTag("site-settings", { expire: 0 });

  return NextResponse.json({ ok: true, theme: parsed.data.theme });
}
