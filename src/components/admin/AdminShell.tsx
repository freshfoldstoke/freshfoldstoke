"use client";

import { useEffect, useState, type ReactNode } from "react";
import { X } from "lucide-react";
import { AdminSidebar } from "./AdminSidebar";
import { AdminTopbar } from "./AdminTopbar";

/**
 * Shell for every /admin route: fixed navy sidebar on desktop, slide-over
 * drawer on mobile, sticky top bar and the page content area.
 * (No website Navbar/Footer — the admin area is completely separate.)
 */
export function AdminShell({ children }: { children: ReactNode }) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const closeMenu = () => setIsMenuOpen(false);

  // Close the mobile drawer with the Escape key (basic keyboard support).
  useEffect(() => {
    if (!isMenuOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsMenuOpen(false);
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isMenuOpen]);

  return (
    <div className="min-h-screen bg-bg">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 border-r border-white/5 lg:block">
        <AdminSidebar />
      </aside>

      {/* Mobile drawer + backdrop */}
      {isMenuOpen ? (
        <div className="lg:hidden">
          <button
            type="button"
            onClick={closeMenu}
            aria-label="Close admin menu"
            className="fixed inset-0 z-40 bg-navy/50 backdrop-blur-sm"
          />

          <aside
            id="admin-mobile-menu"
            aria-label="Admin navigation"
            className="fixed inset-y-0 left-0 z-50 w-64 max-w-[85vw] shadow-2xl"
          >
            <button
              type="button"
              onClick={closeMenu}
              aria-label="Close admin menu"
              className="absolute right-3 top-3 z-10 inline-flex h-9 w-9 items-center justify-center rounded-lg text-white/70 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>

            <AdminSidebar onNavigate={closeMenu} />
          </aside>
        </div>
      ) : null}

      {/* Content column */}
      <div className="flex min-h-screen flex-col lg:pl-64">
        <AdminTopbar onMenuClick={() => setIsMenuOpen(true)} />

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-10 lg:py-8">
          {children}
        </main>

        <p className="px-4 pb-6 text-xs text-navy/35 sm:px-6 lg:px-10">
          Fresh Fold admin — enquiries, services and pricing are backed by
          Supabase. Sign out when you have finished.
        </p>
      </div>
    </div>
  );
}
