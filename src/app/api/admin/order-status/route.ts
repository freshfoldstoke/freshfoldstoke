import { NextResponse } from "next/server";
import { updateOrderStatus } from "@/lib/queries";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { getAdminUser } from "@/lib/supabase/server";
import { orderStatusUpdateSchema } from "@/lib/validation";

/**
 * `POST /api/admin/order-status` — records one of the four order stages.
 *
 * Called from `OrdersTable` when the admin taps a status button. The WhatsApp
 * message is opened by the link in the table, so this route only saves the new
 * stage and returns the value it stored.
 *
 * `/api/admin/*` sits outside the `/admin` matcher in `src/proxy.ts`, so the
 * session is checked here instead. When Supabase is not configured at all the
 * panel is running on sample data and the write is allowed to fail loudly
 * rather than locking the client out of their own site.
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

  const parsed = orderStatusUpdateSchema.safeParse(payload);

  if (!parsed.success) {
    return NextResponse.json(
      { error: "That order stage is not recognised." },
      { status: 400 },
    );
  }

  const saved = await updateOrderStatus(parsed.data.id, parsed.data.status);

  if (!saved) {
    return NextResponse.json(
      {
        error:
          "Could not save the new stage — the order was not updated. Please try again.",
      },
      { status: 502 },
    );
  }

  return NextResponse.json({ ok: true, status: parsed.data.status });
}
