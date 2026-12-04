"use client";

import { useFormStatus } from "react-dom";
import { AlertCircle, Loader2, LogIn } from "lucide-react";

const fieldClass =
  "mt-1.5 h-11 w-full rounded-xl border border-navy/15 bg-white px-3.5 text-sm text-navy placeholder:text-navy/35 focus:border-teal focus:outline-none focus:ring-2 focus:ring-teal/30";

const labelClass =
  "text-[11px] font-semibold uppercase tracking-[0.12em] text-navy/50";

function SubmitButton() {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-navy px-4 text-sm font-semibold text-white transition-colors hover:bg-navy/90 disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal focus-visible:ring-offset-2"
    >
      {pending ? (
        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
      ) : (
        <LogIn className="h-4 w-4" aria-hidden="true" />
      )}
      {pending ? "Signing in…" : "Sign in"}
    </button>
  );
}

/**
 * Email + password sign-in against Supabase Auth.
 *
 * The form posts to `/api/admin/login`, which signs in on the server — so the
 * Supabase URL and publishable key never reach the browser and the screen works
 * without JavaScript. The route writes the session cookie that `src/proxy.ts`
 * checks before letting anyone into `/admin`.
 */
export function LoginForm({ error }: { error?: string | null }) {
  return (
    <form action="/api/admin/login" method="post" className="mt-6 space-y-4">
      {error ? (
        <p
          role="alert"
          className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 text-sm leading-relaxed text-red-700"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          {error}
        </p>
      ) : null}

      <div>
        <label htmlFor="email" className={labelClass}>
          Email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          className={fieldClass}
          placeholder="you@freshfoldstoke.co.uk"
        />
      </div>

      <div>
        <label htmlFor="password" className={labelClass}>
          Password
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          className={fieldClass}
          placeholder="••••••••"
        />
      </div>

      <SubmitButton />
    </form>
  );
}
