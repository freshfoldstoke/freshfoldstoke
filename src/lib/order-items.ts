/**
 * Catalogue used by the public order form (`/order`).
 *
 * Every item carries two rates — one for General (personal) customers and one
 * for Commercial (business) accounts — plus an `isActive` flag so the shop can
 * hide an item without deleting it.
 *
 * `orderItems` below is the **fallback**: Admin → Settings → "Order Items &
 * Pricing" stores the live list as JSON in `site_settings` (key `order_items`),
 * and `getOrderCatalogue()` in `src/lib/queries.ts` reads it. The catalogue is
 * always re-read on the server before an order is priced, so the browser only
 * ever sends item *names and quantities* and can never decide what an order
 * costs.
 *
 * ⚠️ The prices here (from the client brief) are only used until the client
 * saves their own list in Admin → Settings.
 */

export type OrderClientType = "general" | "commercial";

/** Highest quantity one line can carry — mirrors `orderLineSchema` in validation.ts. */
export const MAX_ITEM_QUANTITY = 99;

export interface OrderItem {
  /** Value sent to the API and stored in `enquiries.items`. */
  name: string;
  /** Unit price for a General (personal) customer, in integer pence. */
  priceGeneralPence: number;
  /** Unit price for a Commercial (business) customer, in integer pence. */
  priceCommercialPence: number;
  /** `false` hides the item from `/order` but keeps it here for later use. */
  isActive: boolean;
}

export const orderItems: readonly OrderItem[] = [
  {
    name: "Pillow",
    priceGeneralPence: 500,
    priceCommercialPence: 500,
    isActive: true,
  },
  {
    name: "Bed Sheets",
    priceGeneralPence: 500,
    priceCommercialPence: 500,
    isActive: true,
  },
  {
    name: "Pants",
    priceGeneralPence: 500,
    priceCommercialPence: 500,
    isActive: true,
  },
  {
    name: "Shirts",
    priceGeneralPence: 500,
    priceCommercialPence: 500,
    isActive: true,
  },
  {
    name: "Trousers",
    priceGeneralPence: 500,
    priceCommercialPence: 500,
    isActive: true,
  },
  {
    name: "Duvet",
    priceGeneralPence: 500,
    priceCommercialPence: 500,
    isActive: true,
  },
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

/** The rate that applies to a customer type. */
export function rateFor(item: OrderItem, clientType: OrderClientType): number {
  return clientType === "commercial"
    ? item.priceCommercialPence
    : item.priceGeneralPence;
}

/** Only the items the shop has not hidden — what `/order` shows. */
export function activeOrderItems(
  catalogue: readonly OrderItem[] = orderItems,
): OrderItem[] {
  return catalogue.filter((item) => item.isActive);
}

/** Keep a typed quantity between 1 and `MAX_ITEM_QUANTITY`. */
export function clampQuantity(quantity: number): number {
  if (!Number.isFinite(quantity)) return 1;

  return Math.min(MAX_ITEM_QUANTITY, Math.max(1, Math.round(quantity)));
}

/** One item + quantity as submitted by the order form (never priced there). */
export interface OrderLineInput {
  name: string;
  quantity: number;
}

/** A line the server has priced, stored in `enquiries.items`. */
export interface PricedOrderItem {
  name: string;
  /** Unit price in pence for the customer type that placed the order. */
  pricePence: number;
  /** Number of items ordered (1–99). */
  quantity: number;
  /** `pricePence * quantity`. */
  lineTotalPence: number;
}

/**
 * A stored line, read back from `enquiries.items`.
 *
 * Rows written before Phase 3 have no `quantity`/`lineTotalPence`; the type
 * says so, and the admin panel reads a missing quantity as one item.
 */
export type OrderLineSnapshot = PricedOrderItem;

/**
 * Price submitted lines against a catalogue.
 *
 * Returns `null` as soon as one name is unknown or hidden, so the API can reject
 * a tampered payload instead of quietly charging for part of it.
 */
export function priceOrder(
  lines: readonly OrderLineInput[],
  catalogue: readonly OrderItem[] = orderItems,
  clientType: OrderClientType = "general",
): { items: PricedOrderItem[]; totalPence: number } | null {
  const items: PricedOrderItem[] = [];

  for (const line of lines) {
    const item = getOrderItem(line.name, catalogue);

    // Hidden items are not orderable: the shop has taken them off the form.
    if (!item || !item.isActive) return null;

    const pricePence = rateFor(item, clientType);

    // The same item twice is one line with the quantities added together.
    const existing = items.find((priced) => priced.name === item.name);

    if (existing) {
      existing.quantity = clampQuantity(existing.quantity + line.quantity);
      existing.lineTotalPence = existing.pricePence * existing.quantity;
      continue;
    }

    const quantity = clampQuantity(line.quantity);

    items.push({
      name: item.name,
      pricePence,
      quantity,
      lineTotalPence: pricePence * quantity,
    });
  }

  if (items.length === 0) return null;

  return {
    items,
    totalPence: items.reduce((sum, item) => sum + item.lineTotalPence, 0),
  };
}

/** Running total for the live summary on the order form (unknown names skip). */
export function totalFor(
  lines: readonly OrderLineInput[],
  catalogue: readonly OrderItem[] = orderItems,
  clientType: OrderClientType = "general",
): number {
  return lines.reduce((sum, line) => {
    const item = getOrderItem(line.name, catalogue);
    if (!item || !item.isActive) return sum;

    return sum + rateFor(item, clientType) * clampQuantity(line.quantity);
  }, 0);
}

/** Integer pence, or `null` when the value is not a usable price. */
function toPence(value: unknown): number | null {
  if (typeof value !== "number" || !Number.isInteger(value) || value < 0) {
    return null;
  }

  return value;
}

/**
 * Validate the JSON stored under `order_items`.
 *
 * Accepts both shapes: Phase 2 rows (`{ name, pricePence }`) and Phase 3 rows
 * (`{ name, priceGeneralPence, priceCommercialPence, isActive }`). A legacy
 * price becomes both rates, so a shop that has not touched the new pricing card
 * keeps charging exactly what it charged before.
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

    const record = entry as Record<string, unknown>;
    const name = typeof record.name === "string" ? record.name.trim() : "";

    if (!name) return null;

    const legacyPence = toPence(record.pricePence);
    const general = toPence(record.priceGeneralPence) ?? legacyPence;
    const commercial =
      toPence(record.priceCommercialPence) ?? legacyPence ?? general;

    if (general === null || commercial === null) return null;

    // Silently drop duplicates instead of failing the whole catalogue.
    if (
      items.some(
        (existing) => existing.name.toLowerCase() === name.toLowerCase(),
      )
    ) {
      continue;
    }

    items.push({
      name,
      priceGeneralPence: general,
      priceCommercialPence: commercial,
      isActive: typeof record.isActive === "boolean" ? record.isActive : true,
    });
  }

  return items.length > 0 ? items : null;
}

/** Stable JSON for `site_settings.value` — the shape `parseOrderCatalogue` reads. */
export function serialiseOrderCatalogue(items: readonly OrderItem[]): string {
  return JSON.stringify(
    items.map((item) => ({
      name: item.name,
      priceGeneralPence: item.priceGeneralPence,
      priceCommercialPence: item.priceCommercialPence,
      isActive: item.isActive,
    })),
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
