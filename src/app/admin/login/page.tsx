import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { BrandMark } from "@/components/brand/BrandMark";
import { LoginForm } from "@/components/admin/LoginForm";

export const metadata: Metadata = {
  title: "Sign in | Fresh Fold Admin",
  robots: { index: false, follow: false },
};

/**
 * The screen reads the `?error=` code, so it renders on demand instead of being
 * prerendered — a sign-in page gains nothing from a static shell.
 */
export const instant = false;

/** Messages for the `?error=` codes set by `/api/admin/login`. */
const ERROR_MESSAGES: Record<string, string> = {
  invalid:
    "Those details were not recognised. Check the email and password, then try again.",
  missing: "Enter your email address and password.",
  config: "Sign-in is not available yet. Please contact the site administrator.",
};

/**
 * Sign-in screen for the admin panel.
 *
 * Lives outside the `(panel)` route group so it renders without the sidebar.
 * The form posts to `/api/admin/login`, which signs in on the server and
 * redirects to `/admin`; a failure comes back here as `?error=<reason>`.
 * `src/proxy.ts` bounces signed-in visitors straight to `/admin`.
 */
export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-cream px-4 py-12">
      <div className="w-full max-w-sm">
        <div className="rounded-3xl border border-navy/5 bg-white p-6 shadow-sm sm:p-8">
          <BrandMark tone="light" size="sm" subtitle="Admin panel" />

          <h1 className="mt-6 text-xl font-bold tracking-tight text-navy">
            Sign in
          </h1>
          <p className="mt-1.5 text-sm leading-relaxed text-navy/60">
            Use the email address and password set up for Fresh Fold staff.
          </p>

          <LoginForm
            error={error ? (ERROR_MESSAGES[error] ?? ERROR_MESSAGES.config) : null}
          />

          <p className="mt-5 flex items-start gap-2 rounded-xl bg-navy/[0.03] px-3 py-2.5 text-xs leading-relaxed text-navy/55">
            <ShieldCheck
              className="mt-0.5 h-3.5 w-3.5 shrink-0 text-teal"
              aria-hidden="true"
            />
            Sessions are stored in secure cookies and expire automatically. Only
            accounts on the admin allow-list in Supabase can open the panel.
          </p>
        </div>

        <Link
          href="/"
          className="mt-6 inline-flex items-center justify-center gap-2 text-sm font-semibold text-navy/50 transition-colors hover:text-navy"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to the website
        </Link>
      </div>
    </main>
  );
}
