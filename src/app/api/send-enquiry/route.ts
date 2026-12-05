import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { formatPrice } from "@/lib/data";
import {
  orderClientTypeLabels,
  priceOrder,
  type PricedOrderItem,
} from "@/lib/order-items";
import {
  readOrderCatalogue,
  saveEnquiry,
  type NewEnquiry,
} from "@/lib/queries";
import {
  getEnquiryFromEmail,
  getEnquiryToEmail,
  getResend,
  getSiteUrl,
  isResendConfigured,
} from "@/lib/resend";
import { enquirySchema, type EnquiryPayload } from "@/lib/validation";

const GENERIC_ERROR =
  "Something went wrong while sending your message. Please try again in a moment.";

/**
 * Shown to the visitor only when the enquiry could neither be stored nor
 * emailed — i.e. the site is not configured at all yet. The actionable setup
 * hint goes to the server log instead of the browser.
 */
const NOT_CONFIGURED_ERROR =
  "We couldn't send your message right now. Please try again in a few minutes or call us during opening hours.";

/** Everything an order needs once the server has re-priced the selection. */
interface OrderContext {
  /** Customer-facing reference, e.g. ORD-8F3C1A. */
  ref: string;
  items: PricedOrderItem[];
  totalPence: number;
}

type OrderPayload = Extract<EnquiryPayload, { type: "order" }>;

/** Short reference the customer can quote back to the shop. */
function createOrderRef(): string {
  return `ORD-${randomUUID().replace(/-/g, "").slice(0, 6).toUpperCase()}`;
}

/** Plain-text summary stored in `enquiries.message` (admin inbox + email). */
function buildOrderSummary(data: OrderPayload, order: OrderContext): string {
  const units = order.items.reduce((sum, item) => sum + item.quantity, 0);

  return [
    `Order reference: ${order.ref}`,
    `Customer type: ${orderClientTypeLabels[data.clientType]}`,
    `Collection address: ${data.address}`,
    `Location link: ${data.locationUrl?.trim() || "Not provided"}`,
    `Items (${units} item${units === 1 ? "" : "s"}):`,
    ...order.items.map(
      (item) =>
        `• ${item.quantity} × ${item.name} — ${formatPrice(item.pricePence)} each = ${formatPrice(item.lineTotalPence)}`,
    ),
    `Total: ${formatPrice(order.totalPence)}`,
  ].join("\n");
}

interface EmailField {
  label: string;
  value: string;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/** Map either validated form onto the `public.enquiries` row shape. */
function buildEnquiryRow(
  data: EnquiryPayload,
  order: OrderContext | null,
): NewEnquiry {
  if (data.type === "contact") {
    return {
      type: "contact",
      full_name: data.name,
      business_name: null,
      email: data.email,
      phone: data.phone?.trim() || null,
      postcode: null,
      message: data.message,
    };
  }

  if (data.type === "order") {
    if (!order) throw new Error("Order context missing for an order enquiry.");

    return {
      type: "order",
      full_name: data.name,
      business_name: null,
      email: data.email?.trim() || null,
      phone: data.phone,
      postcode: null,
      message: buildOrderSummary(data, order),
      address: data.address,
      location_url: data.locationUrl?.trim() || null,
      client_type: data.clientType,
      items: order.items,
      total_pence: order.totalPence,
      order_ref: order.ref,
    };
  }

  return {
    type: "commercial",
    full_name: data.fullName,
    business_name: data.businessName,
    email: data.email,
    phone: data.telephone,
    postcode: data.postcode,
    message: [
      `Business type: ${data.businessType}`,
      `Weekly volume: ${data.weeklyVolume?.trim() || "Not specified"}`,
      `Collection / delivery: ${
        data.collectionRequirements?.trim() || "Not specified"
      }`,
      `Additional information: ${data.additionalInformation?.trim() || "None"}`,
    ].join("\n"),
  };
}

function buildFields(
  data: EnquiryPayload,
  order: OrderContext | null,
): EmailField[] {
  if (data.type === "contact") {
    return [
      { label: "Name", value: data.name },
      { label: "Email", value: data.email },
      { label: "Phone", value: data.phone?.trim() || "Not provided" },
      { label: "Message", value: data.message },
    ];
  }

  if (data.type === "order") {
    if (!order) throw new Error("Order context missing for an order enquiry.");

    return [
      { label: "Order reference", value: order.ref },
      { label: "Name", value: data.name },
      { label: "Phone", value: data.phone },
      { label: "Email", value: data.email?.trim() || "Not provided" },
      {
        label: "Customer type",
        value: orderClientTypeLabels[data.clientType],
      },
      { label: "Collection address", value: data.address },
      {
        label: "Location link",
        value: data.locationUrl?.trim() || "Not provided",
      },
      {
        label: "Items",
        value: order.items
          .map(
            (item) =>
              `${item.quantity} × ${item.name} — ${formatPrice(item.pricePence)} each = ${formatPrice(item.lineTotalPence)}`,
          )
          .join("\n"),
      },
      { label: "Total", value: formatPrice(order.totalPence) },
    ];
  }

  return [
    { label: "Full name", value: data.fullName },
    { label: "Business name", value: data.businessName },
    { label: "Telephone", value: data.telephone },
    { label: "Email", value: data.email },
    { label: "Business postcode", value: data.postcode },
    { label: "Type of business", value: data.businessType },
    {
      label: "Weekly volume",
      value: data.weeklyVolume?.trim() || "Not specified",
    },
    {
      label: "Collection / delivery",
      value: data.collectionRequirements?.trim() || "Not specified",
    },
    {
      label: "Additional information",
      value: data.additionalInformation?.trim() || "None",
    },
  ];
}

function buildHtml(heading: string, fields: EmailField[]): string {
  const rows = fields
    .map(
      ({ label, value }) => `
            <tr>
              <td style="padding:10px 16px;border-bottom:1px solid #e5e7eb;font:600 13px/1.5 Arial,Helvetica,sans-serif;color:#1c2a38;vertical-align:top;white-space:nowrap;">${escapeHtml(label)}</td>
              <td style="padding:10px 16px;border-bottom:1px solid #e5e7eb;font:400 14px/1.6 Arial,Helvetica,sans-serif;color:#33475b;">${escapeHtml(value).replace(/\n/g, "<br />")}</td>
            </tr>`,
    )
    .join("");

  return `<!DOCTYPE html>
<html lang="en">
  <body style="margin:0;padding:24px;background:#f8f9fa;">
    <table role="presentation" width="100%" style="max-width:600px;margin:0 auto;border-collapse:collapse;background:#ffffff;border-radius:12px;overflow:hidden;">
      <tr>
        <td style="padding:20px 24px;background:#1c2a38;">
          <p style="margin:0;font:700 18px/1.4 Arial,Helvetica,sans-serif;color:#ffffff;">Fresh Fold<span style="color:#4a90e2;">.</span></p>
          <p style="margin:4px 0 0;font:400 13px/1.5 Arial,Helvetica,sans-serif;color:#c7d2dd;">${escapeHtml(heading)}</p>
        </td>
      </tr>
      <tr>
        <td style="padding:8px 8px 16px;">
          <table role="presentation" width="100%" style="border-collapse:collapse;">
            ${rows}
          </table>
        </td>
      </tr>
      <tr>
        <td style="padding:12px 24px 20px;font:400 12px/1.5 Arial,Helvetica,sans-serif;color:#8896a5;">
          Sent from ${escapeHtml(getSiteUrl())}
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

export async function POST(request: Request) {
  let payload: unknown;

  try {
    payload = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid request body." },
      { status: 400 },
    );
  }

  const parsed = enquirySchema.safeParse(payload);

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please check the form and try again." },
      { status: 400 },
    );
  }

  const data = parsed.data;

  // Orders are re-priced here — the browser only sends item names and
  // quantities, so the total stored in the admin inbox and the email can never
  // be tampered with.
  let order: OrderContext | null = null;

  if (data.type === "order") {
    // Prices always come from the live catalogue (Admin → Settings → "Order
    // Items & Pricing"), never from the browser.
    const catalogue = await readOrderCatalogue();
    const priced = priceOrder(data.items, catalogue, data.clientType);

    if (!priced) {
      return NextResponse.json(
        { error: "Please select at least one item from the list." },
        { status: 400 },
      );
    }

    order = { ref: createOrderRef(), ...priced };
  }

  const orderRef = order?.ref ?? null;

  // Store first: even if email delivery fails the enquiry is never lost — it
  // shows up in the admin inbox regardless.
  const stored = await saveEnquiry(buildEnquiryRow(data, order));

  if (!isResendConfigured()) {
    console.error(
      "[send-enquiry] RESEND_API_KEY is missing or still a placeholder.",
    );

    return stored
      ? NextResponse.json({ ok: true, stored, emailed: false, orderRef })
      : NextResponse.json({ error: NOT_CONFIGURED_ERROR }, { status: 503 });
  }

  const fields = buildFields(data, order);
  const heading =
    data.type === "contact"
      ? "New website message"
      : data.type === "order"
        ? "New order request"
        : "New commercial quote request";
  const subject =
    data.type === "contact"
      ? `New website message from ${data.name}`
      : data.type === "order"
        ? `New order ${orderRef ?? ""} — ${data.name}`
        : `Commercial quote request — ${data.businessName}`;
  const text = [
    heading,
    "",
    ...fields.map(({ label, value }) => `${label}: ${value}`),
    "",
    `Sent from ${getSiteUrl()}`,
  ].join("\n");

  try {
    const { error } = await getResend().emails.send({
      from: getEnquiryFromEmail(),
      to: getEnquiryToEmail(),
      // Orders may arrive with a phone number only, in which case there is no
      // address to reply to and the shop calls the customer back instead.
      ...(data.type === "order"
        ? data.email?.trim()
          ? { replyTo: data.email.trim() }
          : {}
        : { replyTo: data.email }),
      subject,
      text,
      html: buildHtml(heading, fields),
    });

    if (error) {
      console.error("[send-enquiry] Resend returned an error:", error);

      return stored
        ? NextResponse.json({ ok: true, stored, emailed: false, orderRef })
        : NextResponse.json({ error: GENERIC_ERROR }, { status: 502 });
    }

    return NextResponse.json({ ok: true, stored, emailed: true, orderRef });
  } catch (cause) {
    console.error("[send-enquiry] Failed to send email:", cause);

    return stored
      ? NextResponse.json({ ok: true, stored, emailed: false, orderRef })
      : NextResponse.json({ error: GENERIC_ERROR }, { status: 500 });
  }
}
