"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, Droplets } from "lucide-react";
import { adminNavItems, isNavItemActive } from "./nav-items";
import { cn } from "@/lib/utils";

/**
 * Sidebar contents for the admin panel.
 * Rendered twice: fixed on desktop, inside a drawer on mobile.
 */
export function AdminSidebar({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();

  return (
    <div className="flex h-full flex-col bg-navy text-white">
      {/* Brand */}
      <Link
        href="/admin"
        onClick={onNavigate}
        className="flex items-center gap-3 border-b border-white/10 px-5 py-5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-teal"
      >
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal/15 text-teal">
          <Droplets className="h-5 w-5" aria-hidden="true" />
        </span>
        <span className="min-w-0">
          <span className="block text-base font-bold tracking-tight">
            Fresh Fold<span className="text-teal">.</span>
          </span>
          <span className="block text-[10px] font-semibold uppercase tracking-[0.2em] text-white/45">
            Admin panel
          </span>
        </span>
      </Link>

      {/* Navigation */}
      <nav
        aria-label="Admin sections"
        className="flex-1 space-y-1 overflow-y-auto px-3 py-4"
      >
        {adminNavItems.map(({ href, label, icon: Icon }) => {
          const isActive = isNavItemActive(pathname, href);

          return (
            <Link
              key={href}
              href={href}
              onClick={onNavigate}
              aria-current={isActive ? "page" : undefined}
              className={cn(
                "group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal/70",
                isActive
                  ? "bg-white/10 text-white"
                  : "text-white/60 hover:bg-white/5 hover:text-white",
              )}
            >
              {isActive ? (
                <span
                  className="absolute inset-y-2 left-0 w-1 rounded-full bg-teal"
                  aria-hidden="true"
                />
              ) : null}

              <Icon
                className={cn(
                  "h-[18px] w-[18px] shrink-0 transition-colors",
                  isActive
                    ? "text-teal"
                    : "text-white/45 group-hover:text-teal",
                )}
                aria-hidden="true"
              />
              {label}
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="border-t border-white/10 p-3">
        <Link
          href="/"
          onClick={onNavigate}
          className="flex items-center justify-between gap-2 rounded-xl bg-white/5 px-3 py-2.5 text-xs font-semibold text-white/70 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal/70"
        >
          View website
          <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
        </Link>

        <p className="mt-3 px-1 text-[11px] leading-relaxed text-white/30">
          Preview build — dummy data until Supabase is connected.
        </p>
      </div>
    </div>
  );
}
