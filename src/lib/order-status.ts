/**
 * Order lifecycle used by Admin → Orders.
 *
 * The four stages the shop works through map 1:1 onto the `enquiries.status`
 * values that already exist in `supabase/schema.sql` (`new`, `in-progress`,
 * `quoted`, `closed`), so an order needs no extra column and can never fall
 * outside the table's check constraint:
 *
 *   Message Received → new          (request landed, not yet confirmed)
 *   Order Approved   → in-progress  (price agreed, drop-off invited)
 *   Order Received   → quoted       (laundry is in the shop)
 *   Order Dispatched → closed       (cleaned and handed back)
 *
 * `buildOrderStatusMessage()` writes the WhatsApp text the admin sends with one
 * tap — keep it plain sentences, `wa.me` links do not carry formatting.
 */

import { site } from "@/lib/site";

export type OrderStatus =
  | "message-received"
  | "order-approved"
  | "order-received"
  | "order-dispatched";

/** The only values `public.enquiries.status` accepts. */
export type OrderEnquiryStatus = "new" | "in-progress" | "quoted" | "closed";

export interface OrderStatusMeta {
  /** Long label used in the table and the detail panel. */
  label: string;
  /** Short label on the WhatsApp action button. */
  action: string;
  /** One-line hint shown under the action buttons. */
  description: string;
  /** Tailwind classes for the status pill (matches `statusMeta` in data.ts). */
  className: string;
  /** Row value written to `enquiries.status`. */
  enquiryStatus: OrderEnquiryStatus;
}

export const orderStatusMeta: Record<OrderStatus, OrderStatusMeta> = {
  "message-received": {
    label: "Message Received",
    action: "Message Received",
    description: "Acknowledge the request and confirm the collection details.",
    className: "bg-navy/5 text-navy/70",
    enquiryStatus: "new",
  },
  "order-approved": {
    label: "Order Approved",
    action: "Order Approved",
    description: "Price agreed — invite the customer to drop the laundry in.",
    className: "bg-teal/10 text-teal-dark",
    enquiryStatus: "in-progress",
  },
  "order-received": {
    label: "Order Received",
    action: "Order Received",
    description: "The laundry is in the shop and being cleaned.",
    className: "bg-amber-100 text-amber-700",
    enquiryStatus: "quoted",
  },
  "order-dispatched": {
    label: "Order Dispatched",
    action: "Order Dispatched",
    description:
      "Cleaned and handed back to the customer — this order now counts towards Revenue.",
    className: "bg-sage/15 text-sage-dark",
    enquiryStatus: "closed",
  },
};

/** Buttons in the order both WhatsApp links and the detail panel render them. */
export const orderStatuses: readonly OrderStatus[] = [
  "message-received",
  "order-approved",
  "order-received",
  "order-dispatched",
];

const statusByEnquiryStatus: Record<OrderEnquiryStatus, OrderStatus> = {
  new: "message-received",
  "in-progress": "order-approved",
  quoted: "order-received",
  closed: "order-dispatched",
};

/** Order stage → the value stored in `enquiries.status`. */
export function orderStatusToEnquiryStatus(
  status: OrderStatus,
): OrderEnquiryStatus {
  return orderStatusMeta[status].enquiryStatus;
}

/** `enquiries.status` → order stage (unknown values read as "new"). */
export function orderStatusFromEnquiryStatus(value: string): OrderStatus {
  return statusByEnquiryStatus[value as OrderEnquiryStatus] ?? "message-received";
}

/** Narrow an untrusted string to an `OrderStatus`. */
export function isOrderStatus(value: unknown): value is OrderStatus {
  return typeof value === "string" && value in orderStatusMeta;
}

/** First name only — WhatsApp messages read better without the surname. */
function firstName(fullName: string): string {
  return fullName.trim().split(/\s+/)[0] || "there";
}

/**
 * Standard WhatsApp message for a status change.
 *
 * The admin never types these: tapping a status button opens WhatsApp with the
 * text already filled in, so every customer receives the same wording.
 */
export function buildOrderStatusMessage({
  status,
  customerName,
  reference,
  total,
}: {
  status: OrderStatus;
  customerName: string;
  /** Customer-facing reference, e.g. ORD-3F9C2A. */
  reference: string;
  /** Already-formatted total, e.g. "£15.00". */
  total?: string;
}): string {
  const name = firstName(customerName);
  const ref = reference ? ` ${reference}` : "";
  const amount = total ? ` Total: ${total}.` : "";

  switch (status) {
    case "order-approved":
      return `Hi ${name}, your order${ref} has been approved.${amount} You can drop your laundry at ${site.address.oneLine}, or reply here to arrange a collection. Call ${site.phone.display} if you need us. — ${site.name}`;

    case "order-received":
      return `Hi ${name}, we've received your laundry for order${ref}. It is being cleaned now and we'll message you as soon as it is ready. — ${site.name}`;

    case "order-dispatched":
      return `Hi ${name}, order${ref} has been cleaned and is on its way back to you.${amount} Thanks for choosing ${site.name} — reply here with any questions.`;

    case "message-received":
    default:
      return `Hi ${name}, thanks for your order${ref} with ${site.name} in Stoke on Trent. We have received your request and will confirm the price and collection time shortly. — ${site.name}`;
  }
}
