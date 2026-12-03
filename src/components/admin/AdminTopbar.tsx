"use client";

import Link from "next/link";
import { LogOut, Menu } from "lucide-react";

/**
 * Admin top bar: mobile menu toggle, panel title and logout button.
 * Logout simply returns to the public site until Supabase Auth is wired up.
 */
export function AdminTopbar({ onMenuClick }: { onMenuClick: () => void }) {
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
          Preview mode
        </span>

        <span
          className="hidden h-9 w-9 items-center justify-center rounded-full bg-navy text-[11px] font-bold text-white sm:inline-flex"
          title="Signed in as admin (demo)"
        >
          FF
        </span>

        <Link
          href="/"
          title="Auth is coming soon — this returns you to the website"
          className="inline-flex h-10 items-center justify-center gap-2 rounded-full border border-navy/15 px-4 text-sm font-semibold text-navy/70 transition-colors hover:border-navy/30 hover:bg-navy/5 hover:text-navy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal"
        >
          <LogOut className="h-4 w-4" aria-hidden="true" />
          Logout
        </Link>
      </div>
    </header>
  );
}
