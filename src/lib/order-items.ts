/**
 * Catalogue used by the public order form (`/order`).
 *
 * `orderItems` below is the **fallback**: Admin → Settings → "Order items"
 * stores the live list as JSON in `site_settings` (key `order_items`), and
 * `getOrderCatalogue()` in `src/lib/queries.ts` reads it. The catalogue is
 * always re-read on the server before an order is priced, so the browser only
 * ever sends item *names* and can never decide what an order costs.
 *
 * ⚠️ The prices here (from the client brief) are only used until the client
 * saves their own list in Admin → Settings.
 */

export type OrderClientType = "general" | "commercial";

export interface OrderItem {
  /** Value sent to the API and stored in `enquiries.items`. */
  name: string;
  /** Price in integer pence, so money is never a float. */
  pricePence: number;
}

export const orderItems: readonly OrderItem[] = [
  { name: "Pillow", pricePence: 500 },
  { name: "Bed Sheets", pricePence: 500 },
  { name: "Pants", pricePence: 500 },
  { name: "Shirts", pricePence: 500 },
  { name: "Trousers", pricePence: 500 },
  { name: "Duvet", pricePence: 500 },
];

/** Names only — handy for the zod enum that validates a submitted order. */
export const orderItemNames = orderItems.map((item) => item.name) as [
  string,
  ...string[],
];

/** `site_settings` key that holds the admin-edited catalogue (JSON). */
export const ORDER_CATALOGUE_KEY = "order_items";

/** Look an item up by name (case-insensitive, trimmed). */
export function getOrderItem(
  name: string,
  catalogue: readonly OrderItem[] = orderItems,
): OrderItem | undefined {
  const needle = name.trim().toLowerCase();
  return catalogue.find((item) => item.name.toLowerCase() === needle);
}

/**
 * Price a list of item names against a catalogue.
 *
 * Returns `null` as soon as one name is not in the catalogue, so the API can
 * reject a tampered payload instead of quietly charging for part of it.
 */
export function priceOrder(
  names: string[],
  catalogue: readonly OrderItem[] = orderItems,
): { items: OrderItem[]; totalPence: number } | null {
  const items: OrderItem[] = [];

  for (const name of names) {
    const item = getOrderItem(name, catalogue);
    if (!item) return null;
    // Ticking the same box twice is still one item.
    if (items.some((existing) => existing.name === item.name)) continue;
    items.push({ ...item });
  }

  if (items.length === 0) return null;

  return {
    items,
    totalPence: items.reduce((sum, item) => sum + item.pricePence, 0),
  };
}

/** Running total for the live summary on the order form (unknown names skip). */
export function totalFor(
  names: readonly string[],
  catalogue: readonly OrderItem[] = orderItems,
): number {
  return names.reduce((sum, name) => {
    const item = getOrderItem(name, catalogue);
    return item ? sum + item.pricePence : sum;
  }, 0);
}

/**
 * Validate the JSON stored under `order_items`.
 *
 * Returns `null` when the setting is missing or malformed, so callers fall back
 * to `orderItems` instead of showing the shop an empty catalogue.
 */
export function parseOrderCatalogue(raw: unknown): OrderItem[] | null {
  let parsed: unknown = raw;

  if (typeof raw === "string") {
    try {
      parsed = JSON.parse(raw);
    } catch {
      return null;
    }
  }

  if (!Array.isArray(parsed)) return null;

  const items: OrderItem[] = [];

  for (const entry of parsed) {
    if (!entry || typeof entry !== "object") return null;
    const { name, pricePence } = entry as Record<string, unknown>;
    if (typeof name !== "string" || !name.trim()) return null;
    if (typeof pricePence !== "number" || !Number.isInteger(pricePence)) return null;
    if (pricePence < 0) return null;
    // Silently drop duplicates instead of failing the whole catalogue.
    if (items.some((existing) => existing.name === name.trim())) continue;
    items.push({ name: name.trim(), pricePence });
  }

  return items.length > 0 ? items : null;
}

/** Stable JSON for `site_settings.value` — the shape `parseOrderCatalogue` reads. */
export function serialiseOrderCatalogue(items: readonly OrderItem[]): string {
  return JSON.stringify(
    items.map((item) => ({ name: item.name, pricePence: item.pricePence })),
  );
}

/** Human label for the client-type select. */
export const orderClientTypes: { value: OrderClientType; label: string }[] = [
  { value: "general", label: "General (personal laundry)" },
  { value: "commercial", label: "Commercial (business account)" },
];

export const orderClientTypeLabels: Record<OrderClientType, string> = {
  general: "General",
  commercial: "Commercial",
};
