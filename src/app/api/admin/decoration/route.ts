import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { SITE_DECORATION_KEY } from "@/lib/decoration";
import { saveSiteSetting } from "@/lib/queries";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { getAdminUser } from "@/lib/supabase/server";
import { siteDecorationUpdateSchema } from "@/lib/validation";

/**
 * `POST /api/admin/decoration` — saves the website look chosen on
 * Admin → Web Decoration (`/admin/decoration`).
 *
 * One row in `site_settings` (key `decoration`) holding one of the ids from
 * `src/lib/decoration.ts`: `white`, `current` or `modern`. The website layout
 * turns it into `data-decoration="…"` plus the `ff-deco` / `ff-deco-modern`
 * classes, and every premium rule in `globals.css` is scoped under those
 * classes — so the change repaints the public site without a rebuild, and the
 * admin panel is never decorated.
 *
 * The `site-settings` cache tag is expired immediately (`{ expire: 0 }`) so the
 * next request already renders in the new look.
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
      {
        error:
          "That decoration option is not available — choose White, Current or Modern.",
      },
      { status: 400 },
    );
  }

  const decoration = parsed.data.decoration;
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
