import { NextResponse } from "next/server";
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

const NOT_CONFIGURED_ERROR =
  "Email sending is not configured yet. Please add a Resend API key to .env.local.";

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

function buildFields(data: EnquiryPayload): EmailField[] {
  if (data.type === "contact") {
    return [
      { label: "Name", value: data.name },
      { label: "Email", value: data.email },
      { label: "Phone", value: data.phone?.trim() || "Not provided" },
      { label: "Message", value: data.message },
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

  if (!isResendConfigured()) {
    console.error(
      "[send-enquiry] RESEND_API_KEY is missing or still a placeholder.",
    );
    return NextResponse.json(
      { error: NOT_CONFIGURED_ERROR },
      { status: 503 },
    );
  }

  const data = parsed.data;
  const fields = buildFields(data);
  const heading =
    data.type === "contact"
      ? "New website message"
      : "New commercial quote request";
  const subject =
    data.type === "contact"
      ? `New website message from ${data.name}`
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
      replyTo: data.email,
      subject,
      text,
      html: buildHtml(heading, fields),
    });

    if (error) {
      console.error("[send-enquiry] Resend returned an error:", error);
      return NextResponse.json({ error: GENERIC_ERROR }, { status: 502 });
    }

    return NextResponse.json({ ok: true });
  } catch (cause) {
    console.error("[send-enquiry] Failed to send email:", cause);
    return NextResponse.json({ error: GENERIC_ERROR }, { status: 500 });
  }
}
