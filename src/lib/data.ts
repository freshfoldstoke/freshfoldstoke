/**
 * Shared domain types, display metadata and sample rows.
 *
 * The Supabase tables created by `supabase/schema.sql` are the source of truth.
 * The `sample*` arrays at the bottom of this file are only a graceful fallback
 * for when the database is not reachable (env vars missing, tables not created
 * yet, network error) — that keeps the site and the admin panel rendering, and
 * keeps `next build` working without a database connection.
 */

import type { OrderClientType, OrderItem } from "@/lib/order-items";
import { orderClientTypeLabels } from "@/lib/order-items";
import { site } from "@/lib/site";

export type EnquiryType = "contact" | "commercial" | "order";
export type EnquiryStatus = "new" | "in-progress" | "quoted" | "closed";

/** Row shape of `public.enquiries`. */
export interface EnquiryRow {
  id: string;
  type: EnquiryType;
  full_name: string;
  business_name: string | null;
  /** Null for orders placed without an email address (phone only). */
  email: string | null;
  phone: string | null;
  postcode: string | null;
  message: string | null;
  status: EnquiryStatus;
  created_at: string;

  // ----- Order-only columns (nullable, ignored by contact/commercial rows) ---
  /** Collection address typed into the order form. */
  address?: string | null;
  /** Google Maps / share link the customer pasted in. */
  location_url?: string | null;
  client_type?: OrderClientType | null;
  /** `[{ name, pricePence }]` — server-priced snapshot of the order. */
  items?: OrderItem[] | null;
  total_pence?: number | null;
  /** Short reference quoted to the customer, e.g. ORD-3F9C2A. */
  order_ref?: string | null;
}

/** Row shape of `public.pricing`. `price_pence` null = price not confirmed. */
export interface PricingRow {
  id: string;
  service_name: string;
  capacity: string | null;
  price_pence: number | null;
  is_active: boolean;
  sort_order: number;
}

/** Row shape of `public.services`. */
export interface ServiceRow {
  id: string;
  title: string;
  description: string | null;
  icon_name: string | null;
  is_active: boolean;
  is_commercial: boolean;
  sort_order: number;
}

/** Extra details shown for rows submitted from the public `/order` form. */
export interface AdminEnquiryOrder {
  /** Collection address typed by the customer. */
  address: string;
  /** Google Maps / share link, when the customer pasted one. */
  locationUrl?: string;
  /** "General" or "Commercial". */
  clientType?: string;
  /** Item name + already-formatted price, e.g. { name: "Shirts", price: "£5.00" }. */
  items: { name: string; price: string }[];
  /** Already-formatted order total, e.g. "£15.00". */
  total: string;
}

/** View model for the admin enquiry table (text already formatted). */
export interface AdminEnquiry {
  id: string;
  /** Short human reference, e.g. ENQ-3F9C2A (orders use ORD-XXXXXX). */
  reference: string;
  name: string;
  email: string;
  phone: string;
  postcode?: string;
  /** Only present for commercial enquiries. */
  business?: string;
  type: EnquiryType;
  message: string;
  date: string;
  status: EnquiryStatus;
  /** Only present when `type === "order"`. */
  order?: AdminEnquiryOrder;
}

export const statusMeta: Record<
  EnquiryStatus,
  { label: string; className: string }
> = {
  new: { label: "New", className: "bg-teal/10 text-teal-dark" },
  "in-progress": {
    label: "In progress",
    className: "bg-amber-100 text-amber-700",
  },
  quoted: { label: "Quoted", className: "bg-sage/15 text-sage-dark" },
  closed: { label: "Closed", className: "bg-navy/5 text-navy/55" },
};

export const typeMeta: Record<
  EnquiryType,
  { label: string; className: string }
> = {
  contact: { label: "Contact", className: "bg-navy/5 text-navy/70" },
  commercial: { label: "Commercial", className: "bg-teal/10 text-teal-dark" },
  order: { label: "Order", className: "bg-sage/15 text-sage-dark" },
};

/** "£4.50", or "£TBC" while a price has not been confirmed. */
export function formatPrice(pricePence: number | null | undefined): string {
  if (pricePence === null || pricePence === undefined) return "£TBC";

  return new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency: "GBP",
  }).format(pricePence / 100);
}

/** "3 Dec 2026" — fixed to UK time so the server and client never disagree. */
export function formatEnquiryDate(isoDate: string): string {
  const date = new Date(isoDate);

  if (Number.isNaN(date.getTime())) return "—";

  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Europe/London",
  }).format(date);
}

/** Map a database row to the admin table view model. */
export function toAdminEnquiry(row: EnquiryRow): AdminEnquiry {
  const isOrder = row.type === "order";

  return {
    id: row.id,
    reference:
      row.order_ref?.trim() ||
      `ENQ-${row.id.replace(/-/g, "").slice(0, 6).toUpperCase()}`,
    name: row.full_name,
    email: row.email?.trim() || "Not provided",
    phone: row.phone?.trim() || "Not provided",
    postcode: row.postcode ?? undefined,
    business: row.business_name ?? undefined,
    type: row.type,
    message: row.message?.trim() || "No message provided.",
    date: formatEnquiryDate(row.created_at),
    status: row.status,
    order: isOrder
      ? {
          address: row.address?.trim() || "Not provided",
          locationUrl: row.location_url?.trim() || undefined,
          clientType: row.client_type
            ? orderClientTypeLabels[row.client_type]
            : undefined,
          items: (row.items ?? []).map((item) => ({
            name: item.name,
            price: formatPrice(item.pricePence),
          })),
          total: formatPrice(row.total_pence ?? 0),
        }
      : undefined,
  };
}

// -----------------------------------------------------------------------------
//  `site_settings` helpers — the website chrome reads its copy from Supabase,
//  falling back to `src/lib/site.ts` when a value is missing.
// -----------------------------------------------------------------------------

/** `tel:` href for a display number, e.g. "01782 000000" → "tel:01782000000". */
export function toPhoneHref(display: string | null | undefined): string {
  const digits = (display ?? "").replace(/[^\d+]/g, "");

  return digits ? `tel:${digits}` : site.phone.href;
}

/**
 * `wa.me` href for a display number, e.g. "07541 907685" → "https://wa.me/447541907685".
 *
 * `wa.me` only accepts international format, so a UK number that still starts
 * with the trunk "0" has it swapped for the 44 country code. Already
 * international numbers ("+44 …", "4475 …") are passed through unchanged.
 */
export function toWhatsAppHref(display: string | null | undefined): string {
  const digits = (display ?? "").replace(/\D/g, "");

  if (!digits) return site.whatsapp.href;

  const international = digits.startsWith("0")
    ? `44${digits.slice(1)}`
    : digits;

  return `https://wa.me/${international}`;
}

/**
 * Split stored opening hours into day/time rows.
 *
 * Accepts the joined format written by the admin panel
 * ("Monday 7:00am – 8:00pm · Tuesday …") or one entry per line, and falls back
 * to `site.hours` when nothing usable is stored.
 */
export function parseOpeningHours(
  value: string | null | undefined,
): { day: string; time: string }[] {
  const rows = (value ?? "")
    .split(/[·;\n]+/)
    .map((entry) => entry.trim())
    .filter(Boolean)
    .map((entry) => {
      const match = /^(\S+)\s+(.+)$/.exec(entry);
      return match ? { day: match[1], time: match[2] } : null;
    })
    .filter((row): row is { day: string; time: string } => row !== null);

  return rows.length > 0 ? rows : site.hours.map((entry) => ({ ...entry }));
}

// -----------------------------------------------------------------------------
//  Sample rows — fallback only (see the note at the top of this file).
// -----------------------------------------------------------------------------

export const samplePricing: PricingRow[] = [
  {
    id: "sample-pricing-1",
    service_name: "Self-Service Wash",
    capacity: "8 kg",
    price_pence: null,
    is_active: true,
    sort_order: 1,
  },
  {
    id: "sample-pricing-2",
    service_name: "Self-Service Wash",
    capacity: "12 kg",
    price_pence: null,
    is_active: true,
    sort_order: 2,
  },
  {
    id: "sample-pricing-3",
    service_name: "Large-Load Wash",
    capacity: "18 kg",
    price_pence: null,
    is_active: true,
    sort_order: 3,
  },
  {
    id: "sample-pricing-4",
    service_name: "Self-Service Drying",
    capacity: "10 kg",
    price_pence: null,
    is_active: true,
    sort_order: 4,
  },
  {
    id: "sample-pricing-5",
    service_name: "Self-Service Drying",
    capacity: "15 kg",
    price_pence: null,
    is_active: true,
    sort_order: 5,
  },
  {
    id: "sample-pricing-6",
    service_name: "Duvet & Bedding",
    capacity: "Single / Double",
    price_pence: null,
    is_active: true,
    sort_order: 6,
  },
];

export const sampleServices: ServiceRow[] = [
  {
    id: "sample-service-1",
    title: "Self-Service Washing",
    description:
      "Take control with our easy-to-use washing machines — perfect for a quick, affordable wash.",
    icon_name: "droplets",
    is_active: true,
    is_commercial: false,
    sort_order: 1,
  },
  {
    id: "sample-service-2",
    title: "Self-Service Drying",
    description:
      "High-efficiency dryers that leave your clothes warm, dry and ready to go in no time.",
    icon_name: "wind",
    is_active: true,
    is_commercial: false,
    sort_order: 2,
  },
  {
    id: "sample-service-3",
    title: "Large-Load Washing",
    description:
      "Extra-large drums built for bigger loads, busy families and bulky everyday items.",
    icon_name: "layers",
    is_active: true,
    is_commercial: false,
    sort_order: 3,
  },
  {
    id: "sample-service-4",
    title: "Duvet & Bedding Washing",
    description:
      "Give duvets, blankets and bedding a deep, refreshing clean in our oversized machines.",
    icon_name: "bed",
    is_active: true,
    is_commercial: false,
    sort_order: 4,
  },
];

export const sampleEnquiries: EnquiryRow[] = [
  {
    id: "9c41ab3e-0001-4d21-9a1e-0d2c4b6a8f01",
    type: "commercial",
    full_name: "Hannah Whitfield",
    business_name: "The Pottery Suite",
    email: "hannah@thepotterysuite.co.uk",
    phone: "01782 445 210",
    postcode: "ST1 4JF",
    message:
      "We run a six-room guest house near Hanley and would like weekly bed linen and towel laundering. Could you confirm whether collection on Monday mornings is possible and what the weekly cost would be?",
    status: "new",
    created_at: "2026-12-03T09:24:00.000Z",
  },
  {
    id: "1d77c5a2-0001-4d21-9a1e-0d2c4b6a8f02",
    type: "contact",
    full_name: "Daniel Okafor",
    business_name: null,
    email: "daniel.okafor@gmail.com",
    phone: "07700 900 312",
    postcode: null,
    message:
      "Do you have a drum big enough for a king-size duvet and how long does the full wash and dry cycle take? I would like to come in on Saturday morning.",
    status: "new",
    created_at: "2026-12-02T16:05:00.000Z",
  },
  {
    id: "4b92e6d1-0001-4d21-9a1e-0d2c4b6a8f03",
    type: "commercial",
    full_name: "Priya Raval",
    business_name: "Spa Sanctuary",
    email: "priya@spa-sanctuary.co.uk",
    phone: "01782 771 094",
    postcode: "ST5 2AA",
    message:
      "We are a day spa in Newcastle-under-Lyme going through roughly 60 towels and 15 robes a week. Looking for a collection and delivery quote, ideally twice weekly.",
    status: "in-progress",
    created_at: "2026-12-02T08:41:00.000Z",
  },
  {
    id: "8f20d7b6-0001-4d21-9a1e-0d2c4b6a8f04",
    type: "commercial",
    full_name: "Tom Bradshaw",
    business_name: "Bradshaw Bakes",
    email: "tom@bradshawbakes.co.uk",
    phone: "07811 220 118",
    postcode: "ST3 1QT",
    message:
      "Small bakery team of five. We need aprons, tea towels and cloths washed weekly — around 40 kg. Is there a regular contract price for that volume?",
    status: "quoted",
    created_at: "2026-12-01T11:12:00.000Z",
  },
  {
    id: "2c68f4a9-0001-4d21-9a1e-0d2c4b6a8f05",
    type: "contact",
    full_name: "Aisha Mahmood",
    business_name: null,
    email: "aisha.mahmood@outlook.com",
    phone: "07444 118 902",
    postcode: null,
    message:
      "Are you open on Sunday and do you sell detergent on site? I only have a couple of large loads to do.",
    status: "closed",
    created_at: "2026-11-30T13:37:00.000Z",
  },
  {
    id: "5a13e8c7-0001-4d21-9a1e-0d2c4b6a8f06",
    type: "commercial",
    full_name: "Marcus Lee",
    business_name: "Northwood Lettings",
    email: "marcus@northwoodlets.co.uk",
    phone: "01782 330 555",
    postcode: "ST4 2DG",
    message:
      "We manage four short-let flats in Stoke and need same-day changeover laundry for bedding and towels. Can you handle early-morning drop-offs?",
    status: "in-progress",
    created_at: "2026-11-29T07:58:00.000Z",
  },
];

