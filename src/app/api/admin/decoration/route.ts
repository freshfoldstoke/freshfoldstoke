import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import {
  serialiseSiteDecoration,
  SITE_DECORATION_KEY,
} from "@/lib/decoration";
import { saveSiteSetting } from "@/lib/queries";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { getAdminUser } from "@/lib/supabase/server";
import { siteDecorationUpdateSchema } from "@/lib/validation";

/**
 * `POST /api/admin/decoration` — saves the "Website Decoration" switch.
 *
 * Posted by `WebsiteDecorationCard` in Admin → Settings → "Website Decoration".
 * One row in `site_settings` (key `decoration`, value `on` / `off`), which the
 * website layout turns into `data-decoration="on|off"`. Every premium
 * background in `globals.css` is scoped under `[data-decoration="on"]`, so when
 * the switch is off (or the row is missing) the site keeps its plain
 * white / off-white design.
 *
 * The `site-settings` cache tag is expired immediately (`{ expire: 0 }`) so the
 * next request already renders with (or without) the decoration.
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

  const parsed = siteDecorationUpdateSchema.safeParse(payload);

  if (!parsed.success) {
    return NextResponse.json(
      { error: "That switch value is not valid — use “on” or “off”." },
      { status: 400 },
    );
  }

  const decoration = serialiseSiteDecoration(parsed.data.enabled);
  const saved = await saveSiteSetting(SITE_DECORATION_KEY, decoration);

  if (!saved) {
    return NextResponse.json(
      {
        error:
          "Could not save the decoration setting — the website is unchanged. Please try again.",
      },
      { status: 502 },
    );
  }

  revalidateTag("site-settings", { expire: 0 });

  return NextResponse.json({ ok: true, decoration });
}
