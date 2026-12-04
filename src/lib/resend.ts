import { Resend } from "resend";

/**
 * Resend client.
 *
 * The client is created lazily so a missing API key never breaks the build —
 * it only fails when an enquiry is actually sent (with a clear server log).
 */

const PLACEHOLDER_API_KEY = "re_your_api_key_here";

const DEFAULT_TO_EMAIL = "freshfoldstoke@gmail.com";
const DEFAULT_FROM_EMAIL = "Fresh Fold Stoke <onboarding@resend.dev>";
const DEFAULT_SITE_URL = "http://localhost:3000";

let resendClient: Resend | null = null;

/** True when a usable (non-placeholder) API key is present. */
export function isResendConfigured(): boolean {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  return Boolean(apiKey && apiKey !== PLACEHOLDER_API_KEY);
}

/** Returns a shared Resend client, or throws if the key is not configured. */
export function getResend(): Resend {
  const apiKey = process.env.RESEND_API_KEY?.trim();

  if (!apiKey || apiKey === PLACEHOLDER_API_KEY) {
    throw new Error(
      "RESEND_API_KEY is missing or still a placeholder. Add a real key to .env.local to send enquiries.",
    );
  }

  resendClient ??= new Resend(apiKey);
  return resendClient;
}

/** Inbox that receives enquiries (client inbox by default). */
export function getEnquiryToEmail(): string {
  return process.env.ENQUIRY_TO_EMAIL?.trim() || DEFAULT_TO_EMAIL;
}

/** "From" address — must use a domain verified in Resend. */
export function getEnquiryFromEmail(): string {
  return process.env.RESEND_FROM_EMAIL?.trim() || DEFAULT_FROM_EMAIL;
}

/** Canonical site URL, without a trailing slash. */
export function getSiteUrl(): string {
  const url = process.env.NEXT_PUBLIC_SITE_URL?.trim() || DEFAULT_SITE_URL;
  return url.replace(/\/$/, "");
}
