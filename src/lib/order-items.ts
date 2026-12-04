/**
 * Catalogue used by the public order form (`/order`).
 *
 * The list is static for now: the visitor ticks the items they want, the form
 * adds the prices up live, and the API route re-prices the selection from this
 * same file — the browser never decides what an order costs.
 *
 * ⚠️ Prices are placeholders (£5.00 per item, from the client brief) until the
 * per-item pricing screen lands, exactly like the `pricing` table renders
 * "£TBC" while a price is unconfirmed. Change them here and both the form and
 * the confirmation email update together.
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

/** Look an item up by name (case-insensitive, trimmed). */
export function getOrderItem(name: string): OrderItem | undefined {
  const needle = name.trim().toLowerCase();
  return orderItems.find((item) => item.name.toLowerCase() === needle);
}

/**
 * Price a list of item names.
 *
 * Returns `null` as soon as one name is not in the catalogue, so the API can
 * reject a tampered payload instead of quietly charging for part of it.
 */
export function priceOrder(
  names: string[],
): { items: OrderItem[]; totalPence: number } | null {
  const items: OrderItem[] = [];

  for (const name of names) {
    const item = getOrderItem(name);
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

/** Human label for the client-type select. */
export const orderClientTypes: { value: OrderClientType; label: string }[] = [
  { value: "general", label: "General (personal laundry)" },
  { value: "commercial", label: "Commercial (business account)" },
];

export const orderClientTypeLabels: Record<OrderClientType, string> = {
  general: "General",
  commercial: "Commercial",
};
