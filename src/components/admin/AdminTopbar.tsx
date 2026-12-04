"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, LogOut, Menu } from "lucide-react";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";

/**
 * Admin top bar: mobile menu toggle, panel title and sign-out.
 *
 * Sign-out clears the Supabase session cookie (through the browser client) and
 * returns to `/admin/login`, which `src/proxy.ts` will then let through.
 */
export function AdminTopbar({ onMenuClick }: { onMenuClick: () => void }) {
  const router = useRouter();
  const [isSigningOut, setIsSigningOut] = useState(false);

  async function handleSignOut() {
    setIsSigningOut(true);

    const supabase = getSupabaseBrowserClient();

    if (supabase) {
      const { error } = await supabase.auth.signOut();
      if (error) {
        console.error("[admin] Could not sign out:", error);
      }
    }

    router.replace("/admin/login");
    router.refresh();
  }

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-navy/10 bg-white/90 px-4 backdrop-blur sm:px-6 lg:px-10">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Open admin menu"
          aria-controls="admin-mobile-menu"
          className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-navy transition-colors hover:bg-navy/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal lg:hidden"
        >
          <Menu className="h-5 w-5" aria-hidden="true" />
        </button>

        <div className="min-w-0">
          <p className="truncate text-sm font-bold tracking-tight text-navy sm:text-base">
            Fresh Fold Admin
          </p>
          <p className="hidden text-xs text-navy/45 sm:block">
            Smallthorne, Stoke-on-Trent
          </p>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2 sm:gap-3">
        <span className="hidden items-center gap-1.5 rounded-full bg-navy/5 px-3 py-1.5 text-xs font-medium text-navy/60 sm:inline-flex">
          <span className="h-1.5 w-1.5 rounded-full bg-sage" aria-hidden="true" />
          Signed in
        </span>

        <span
          className="hidden h-9 w-9 items-center justify-center rounded-full bg-navy text-[11px] font-bold text-white sm:inline-flex"
          title="Signed in admin"
        >
          FF
        </span>

        <button
          type="button"
          onClick={handleSignOut}
          disabled={isSigningOut}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-full border border-navy/15 px-4 text-sm font-semibold text-navy/70 transition-colors hover:border-navy/30 hover:bg-navy/5 hover:text-navy disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal"
        >
          {isSigningOut ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          ) : (
            <LogOut className="h-4 w-4" aria-hidden="true" />
          )}
          {isSigningOut ? "Signing out…" : "Sign out"}
        </button>
      </div>
    </header>
  );
}
