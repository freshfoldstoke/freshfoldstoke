import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { orderItems as fallbackOrderItems } from "@/lib/order-items";
import { saveOrderCatalogue } from "@/lib/queries";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { getAdminUser } from "@/lib/supabase/server";
import { orderCatalogueSchema } from "@/lib/validation";

/**
 * `POST /api/admin/order-items` — replaces the order catalogue.
 *
 * Posted by `OrderItemsPricingCard` in Admin → Settings. The list is stored as
 * one JSON row in `site_settings` (key `order_items`), which needs no schema
 * change and is protected by the same RLS policies as the rest of the settings.
 *
 * The tag is expired immediately (`{ expire: 0 }`) so the `/order` page and the
 * server-side pricing in `/api/send-enquiry` pick up the new rates on the very
 * next request — an admin who saves a price must never see the old one.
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

  const parsed = orderCatalogueSchema.safeParse(
    (payload as { items?: unknown } | null)?.items,
  );

  if (!parsed.success) {
    return NextResponse.json(
      {
        error:
          parsed.error.issues[0]?.message ??
          "Please check the item list and try again.",
      },
      { status: 400 },
    );
  }

  // The /order page must never end up empty, so at least one item has to stay
  // visible — the card checks this too, but the API cannot trust the browser.
  if (!parsed.data.some((item) => item.isActive)) {
    return NextResponse.json(
      {
        error:
          "Keep at least one item visible, otherwise the order form has nothing to offer.",
      },
      { status: 400 },
    );
  }

  const saved = await saveOrderCatalogue(parsed.data);

  if (!saved) {
    return NextResponse.json(
      {
        error:
          "Could not save the order items — nothing has changed. Please try again.",
        fallback: fallbackOrderItems,
      },
      { status: 502 },
    );
  }

  revalidateTag("order-items", { expire: 0 });

  return NextResponse.json({ ok: true, items: saved });
}
