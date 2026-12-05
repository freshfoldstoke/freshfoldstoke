import { cacheLife, cacheTag } from "next/cache";
import {
  sampleEnquiries,
  samplePricing,
  sampleServices,
  type EnquiryRow,
  type EnquiryType,
  type PricingRow,
  type ServiceRow,
} from "@/lib/data";
import {
  defaultSiteDecoration,
  SITE_DECORATION_KEY,
} from "@/lib/decoration";
import { getEnquiryToEmail } from "@/lib/resend";
import {
  ORDER_CATALOGUE_KEY,
  orderItems as fallbackOrderItems,
  parseOrderCatalogue,
  serialiseOrderCatalogue,
  type OrderClientType,
  type OrderItem,
  type PricedOrderItem,
} from "@/lib/order-items";
import { orderStatusToEnquiryStatus, type OrderStatus } from "@/lib/order-status";
import { site } from "@/lib/site";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { createPublicSupabaseClient } from "@/lib/supabase/public";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { defaultSiteThemeId, SITE_THEME_KEY } from "@/lib/themes";
import type { SupabaseClient } from "@supabase/supabase-js";

/**
 * Every database read used by the site and the admin panel lives here.
 *
 *  • public reads  → cached (`"use cache"` + tags) so pages stay fast and can
 *    be revalidated with `revalidateTag("pricing")` once editing is added.
 *  • admin reads   → never cached; the admin pages render them inside a
 *    Suspense boundary, see `src/app/admin/*\/page.tsx`.
 *  • when Supabase is not configured or a query fails, the sample rows from
 *    `src/lib/data.ts` keep the UI rendering and `source: "sample"` lets the
 *    admin panel say so.
 */

/** Where the rows came from — `sample` means the database was unreachable. */
export type DataSource = "live" | "sample";

export interface DataResult<T> {
  rows: T[];
  source: DataSource;
}

const ENQUIRY_COLUMNS =
  "id, type, full_name, business_name, email, phone, postcode, message, status, created_at, address, location_url, client_type, items, total_pence, order_ref, dispatched_at";
/** Columns that exist before the revenue migration — see `getAdminEnquiries`. */
const ORDER_ENQUIRY_COLUMNS =
  "id, type, full_name, business_name, email, phone, postcode, message, status, created_at, address, location_url, client_type, items, total_pence, order_ref";
/** Columns that exist before the Phase 2 migration — see `getAdminEnquiries`. */
const BASE_ENQUIRY_COLUMNS =
  "id, type, full_name, business_name, email, phone, postcode, message, status, created_at";
const PRICING_COLUMNS =
  "id, service_name, capacity, price_pence, is_active, sort_order";
const SERVICE_COLUMNS =
  "id, title, description, icon_name, is_active, is_commercial, sort_order";

/** Business details from the `site_settings` table. */
export type SiteSettings = Record<string, string>;

const fallbackSiteSettings: SiteSettings = {
  business_name: site.name,
  phone: site.phone.display,
  email: getEnquiryToEmail(),
  address: site.address.lines.join(", "),
  parking: site.parking,
  opening_hours: site.hours
    .map((entry) => `${entry.day} ${entry.time}`)
    .join(" · "),
  directions_url: site.directionsUrl,
  // Top bar + social links (Phase 2). Empty socials render as "#" until the
  // client sends the real profiles over via Admin → Settings.
  top_bar_address: site.address.oneLine,
  top_bar_phone: site.phone.display,
  social_facebook: site.socials.facebook,
  social_instagram: site.socials.instagram,
  social_twitter: site.socials.twitter,
  social_youtube: site.socials.youtube,
  // Website colour theme (Admin → Settings → "Website Appearance"). The root
  // layout turns this into `<html data-theme="…">`.
  [SITE_THEME_KEY]: defaultSiteThemeId,
  // Premium decoration switch (Admin → Settings → "Website Decoration"). The
  // website layout turns this into `data-decoration="on|off"`. Off by default.
  [SITE_DECORATION_KEY]: defaultSiteDecoration,
};

// -----------------------------------------------------------------------------
//  Public website reads
// -----------------------------------------------------------------------------

/** Active price list in display order. */
export async function getPricing(): Promise<PricingRow[]> {
  "use cache";
  cacheTag("pricing");
  cacheLife("hours");

  const supabase = createPublicSupabaseClient();
  if (!supabase) return samplePricing;

  const { data, error } = await supabase
    .from("pricing")
    .select(PRICING_COLUMNS)
    .eq("is_active", true)
    .order("sort_order", { ascending: true });

  if (error) {
    console.error("[supabase] getPricing failed, showing sample prices:", error);
    return samplePricing;
  }

  return data?.length ? (data as PricingRow[]) : samplePricing;
}

/** Active service cards in display order. */
export async function getServices(): Promise<ServiceRow[]> {
  "use cache";
  cacheTag("services");
  cacheLife("hours");

  const supabase = createPublicSupabaseClient();
  if (!supabase) return sampleServices;

  const { data, error } = await supabase
    .from("services")
    .select(SERVICE_COLUMNS)
    .eq("is_active", true)
    .order("sort_order", { ascending: true });

  if (error) {
    console.error("[supabase] getServices failed, showing sample services:", error);
    return sampleServices;
  }

  return data?.length ? (data as ServiceRow[]) : sampleServices;
}

/** Business details, merged over the defaults in `src/lib/site.ts`. */
export async function getSiteSettings(): Promise<SiteSettings> {
  "use cache";
  cacheTag("site-settings");
  cacheLife("hours");

  const supabase = createPublicSupabaseClient();
  if (!supabase) return fallbackSiteSettings;

  const { data, error } = await supabase
    .from("site_settings")
    .select("key, value");

  if (error) {
    console.error("[supabase] getSiteSettings failed, using site.ts:", error);
    return fallbackSiteSettings;
  }

  const rows = data ?? [];
  if (rows.length === 0) return fallbackSiteSettings;

  const settings: SiteSettings = { ...fallbackSiteSettings };

  for (const row of rows) {
    if (row.key && typeof row.value === "string") {
      settings[row.key] = row.value;
    }
  }

  return settings;
}

/**
 * Order catalogue exactly as stored — deliberately not cached.
 *
 * Anything that prices or rewrites the catalogue uses this, so a save in
 * Admin → Settings → "Order items" takes effect on the next order instead of
 * waiting for the cache tag to go stale.
 */
export async function readOrderCatalogue(): Promise<OrderItem[]> {
  const supabase = createPublicSupabaseClient();
  if (!supabase) return [...fallbackOrderItems];

  const { data, error } = await supabase
    .from("site_settings")
    .select("value")
    .eq("key", ORDER_CATALOGUE_KEY)
    .maybeSingle();

  if (error) {
    console.error(
      "[supabase] readOrderCatalogue failed, using order-items.ts:",
      error,
    );
    return [...fallbackOrderItems];
  }

  // No row yet = the client has never saved a list, so the fallback wins.
  return parseOrderCatalogue(data?.value) ?? [...fallbackOrderItems];
}

/** Item names + prices for the public order form. */
export async function getOrderCatalogue(): Promise<OrderItem[]> {
  "use cache";
  cacheTag("order-items");
  cacheLife("hours");
  return readOrderCatalogue();
}

// -----------------------------------------------------------------------------
//  Admin reads — always fresh, service-role key (the proxy already gate-keeps
//  /admin, and these run server-side only).
// -----------------------------------------------------------------------------

const bySortOrder = <T extends { sort_order: number }>(rows: T[]): T[] =>
  [...rows].sort((a, b) => a.sort_order - b.sort_order);

/**
 * Client used by the admin reads.
 *
 * Prefers the service-role key (bypasses RLS, works even before the admin has
 * profiles seeded). When only the publishable key is configured it falls back
 * to the signed-in admin's cookie session — the RLS policies in
 * `supabase/schema.sql` already allow a `profiles.role = 'admin'` user to read
 * (and manage) every table. Returns `null` when neither is available.
 */
async function getAdminReadClient(): Promise<SupabaseClient | null> {
  return createAdminSupabaseClient() ?? (await createSupabaseServerClient());
}

const settingsAsRows = (): { key: string; value: string | null }[] =>
  Object.entries(fallbackSiteSettings).map(([key, value]) => ({ key, value }));

/** Every enquiry, newest first. */
export async function getAdminEnquiries(): Promise<DataResult<EnquiryRow>> {
  const supabase = await getAdminReadClient();
  if (!supabase) return { rows: sampleEnquiries, source: "sample" };

  const select = (columns: string) =>
    supabase
      .from("enquiries")
      .select(columns)
      .order("created_at", { ascending: false });

  // Three tiers, newest column set first. Each fallback drops the columns whose
  // migration has not been run yet so real enquiries keep showing up instead of
  // the whole table failing:
  //   1. everything, including `dispatched_at` (revenue)
  //   2. Phase 2 order columns, no `dispatched_at`
  //   3. the original enquiry columns only
  const columnSets = [
    ENQUIRY_COLUMNS,
    ORDER_ENQUIRY_COLUMNS,
    BASE_ENQUIRY_COLUMNS,
  ];

  let data: unknown[] | null = null;
  let error: { message: string } | null = null;

  for (const columns of columnSets) {
    const result = await select(columns);
    data = result.data as unknown[] | null;
    error = result.error;

    if (!error) break;

    console.warn(
      "[supabase] getAdminEnquiries: a later column set is unavailable, retrying:",
      error.message,
    );
  }

  if (error) {
    console.error("[supabase] getAdminEnquiries failed, showing samples:", error);
    return { rows: sampleEnquiries, source: "sample" };
  }

  return { rows: (data ?? []) as unknown as EnquiryRow[], source: "live" };
}

/**
 * Orders only, newest first, for Admin → Orders.
 *
 * Reuses the enquiries read so the pre-migration fallback (base columns) works
 * exactly the same here — an order with no `items`/`total_pence` still renders.
 */
export async function getAdminOrders(): Promise<DataResult<EnquiryRow>> {
  const { rows, source } = await getAdminEnquiries();
  return { rows: rows.filter((row) => row.type === "order"), source };
}

/** Full price list, including rows that are hidden on the website. */
export async function getAdminPricing(): Promise<DataResult<PricingRow>> {
  const supabase = await getAdminReadClient();
  if (!supabase) return { rows: samplePricing, source: "sample" };

  const { data, error } = await supabase
    .from("pricing")
    .select(PRICING_COLUMNS)
    .order("sort_order", { ascending: true });

  if (error) {
    console.error("[supabase] getAdminPricing failed, showing samples:", error);
    return { rows: samplePricing, source: "sample" };
  }

  return { rows: bySortOrder((data ?? []) as PricingRow[]), source: "live" };
}

/** Full service list, including rows that are hidden on the website. */
export async function getAdminServices(): Promise<DataResult<ServiceRow>> {
  const supabase = await getAdminReadClient();
  if (!supabase) return { rows: sampleServices, source: "sample" };

  const { data, error } = await supabase
    .from("services")
    .select(SERVICE_COLUMNS)
    .order("sort_order", { ascending: true });

  if (error) {
    console.error("[supabase] getAdminServices failed, showing samples:", error);
    return { rows: sampleServices, source: "sample" };
  }

  return { rows: bySortOrder((data ?? []) as ServiceRow[]), source: "live" };
}

/** Business details exactly as stored, for the settings screen. */
export async function getAdminSiteSettings(): Promise<
  DataResult<{ key: string; value: string | null }>
> {
  const supabase = await getAdminReadClient();
  if (!supabase) return { rows: settingsAsRows(), source: "sample" };

  const { data, error } = await supabase
    .from("site_settings")
    .select("key, value")
    .order("key", { ascending: true });

  if (error) {
    console.error("[supabase] getAdminSiteSettings failed, showing site.ts:", error);
    return { rows: settingsAsRows(), source: "sample" };
  }

  return { rows: data ?? [], source: "live" };
}

// -----------------------------------------------------------------------------
//  Writes
// -----------------------------------------------------------------------------

export interface NewEnquiry {
  type: EnquiryType;
  full_name: string;
  business_name: string | null;
  /** Null only for orders placed with a phone number but no email. */
  email: string | null;
  phone: string | null;
  postcode: string | null;
  message: string | null;

  // ----- Order-only columns (Phase 2) — left undefined by the other forms ---
  address?: string | null;
  location_url?: string | null;
  client_type?: OrderClientType | null;
  /** Server-priced snapshot: `[{ name, pricePence, quantity, lineTotalPence }]`. */
  items?: PricedOrderItem[] | null;
  total_pence?: number | null;
  order_ref?: string | null;
}

/**
 * Store an enquiry submitted from the website.
 *
 * Returns `false` when Supabase is not configured or the insert fails — the
 * route handler still emails the enquiry, so no lead is lost.
 */
export async function saveEnquiry(enquiry: NewEnquiry): Promise<boolean> {
  const supabase = createAdminSupabaseClient() ?? createPublicSupabaseClient();

  if (!supabase) {
    console.warn("[supabase] Not configured — enquiry emailed but not stored.");
    return false;
  }

  const { error } = await supabase.from("enquiries").insert(enquiry);

  if (error) {
    console.error("[supabase] Could not store the enquiry:", error);
    return false;
  }

  return true;
}

/**
 * Move an order to the next stage of the shop workflow.
 *
 * The four order stages live in the existing `status` column (mapped in
 * `src/lib/order-status.ts`), so the buttons work without a schema change.
 *
 * Marking an order **Order Dispatched** (the delivered stage) also stamps
 * `dispatched_at`, which is the date the Revenue page files the money under.
 * Moving an order back clears the stamp again, so a correction removes the
 * revenue instead of leaving it behind.
 *
 * Returns `false` when the write did not happen — the API route then tells the
 * admin instead of pretending the customer has been updated.
 */
export async function updateOrderStatus(
  id: string,
  status: OrderStatus,
): Promise<boolean> {
  const supabase = await getAdminReadClient();

  if (!supabase) {
    console.warn("[supabase] Not configured — order status not saved.");
    return false;
  }

  const enquiryStatus = orderStatusToEnquiryStatus(status);

  const write = (payload: Record<string, unknown>) =>
    supabase
      .from("enquiries")
      .update(payload)
      .eq("id", id)
      .eq("type", "order");

  const { error } = await write({
    status: enquiryStatus,
    dispatched_at: status === "order-dispatched" ? new Date().toISOString() : null,
  });

  if (!error) return true;

  // Before `20261205_phase2_revenue_themes.sql` has been run the column does not
  // exist yet. Save the stage on its own so the order workflow keeps working —
  // that order simply carries no delivery date in the revenue report.
  if (isMissingColumn(error, "dispatched_at")) {
    console.warn(
      "[supabase] updateOrderStatus: dispatched_at is missing, saving the stage only:",
      error.message,
    );

    const retry = await write({ status: enquiryStatus });

    if (!retry.error) return true;

    console.error("[supabase] updateOrderStatus failed:", retry.error);
    return false;
  }

  console.error("[supabase] updateOrderStatus failed:", error);
  return false;
}

/**
 * True when PostgREST rejected the write because a column does not exist yet
 * (the migration adding it has not been run).
 */
function isMissingColumn(
  error: { message: string; code?: string },
  column: string,
): boolean {
  return (
    error.code === "PGRST204" ||
    (error.message.includes(column) &&
      /column|schema cache/i.test(error.message))
  );
}

/**
 * Replace the order catalogue (Admin → Settings → "Order items").
 *
 * One JSON row in `site_settings` — no schema change, and protected by the same
 * RLS policies as every other setting. Returns the saved list so the card can
 * show exactly what is now live on `/order`.
 */
export async function saveOrderCatalogue(
  items: OrderItem[],
): Promise<OrderItem[] | null> {
  const supabase = await getAdminReadClient();

  if (!supabase) {
    console.warn("[supabase] Not configured — order items not saved.");
    return null;
  }

  const { error } = await supabase
    .from("site_settings")
    .upsert(
      { key: ORDER_CATALOGUE_KEY, value: serialiseOrderCatalogue(items) },
      { onConflict: "key" },
    );

  if (error) {
    console.error("[supabase] saveOrderCatalogue failed:", error);
    return null;
  }

  return items;
}

/**
 * Upsert one `site_settings` row by key.
 *
 * Used by the small "one switch per row" settings — currently the website theme
 * (`theme`). Returns `false` when Supabase is not configured or the write failed,
 * so the API route can tell the admin instead of pretending the change stuck.
 */
export async function saveSiteSetting(
  key: string,
  value: string,
): Promise<boolean> {
  const supabase = await getAdminReadClient();

  if (!supabase) {
    console.warn(`[supabase] Not configured — "${key}" not saved.`);
    return false;
  }

  const { error } = await supabase
    .from("site_settings")
    .upsert({ key, value }, { onConflict: "key" });

  if (error) {
    console.error(`[supabase] saveSiteSetting("${key}") failed:`, error);
    return false;
  }

  return true;
}

