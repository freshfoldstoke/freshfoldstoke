"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { MessageCircle, ShoppingBag, X } from "lucide-react";
import { WhatsAppIcon } from "@/components/brand/social-icons";
import { cn } from "@/lib/utils";

interface WhatsAppWidgetProps {
  /** `wa.me` link for the shop's number (from site_settings / site.ts). */
  href: string;
  /** Number shown under the heading, e.g. "+44 7541 907685". */
  display?: string;
}

/**
 * Floating WhatsApp launcher pinned to the bottom-right corner.
 *
 * It stays in place while the page scrolls (`fixed`) and pulses with a soft wave
 * animation. Clicking it opens two choices:
 *
 *   • Order Us        → /order, the online order form
 *   • Direct Contact  → the WhatsApp chat (`wa.me` link)
 *
 * The rings are pure CSS (`.ff-wa-wave` in `globals.css`) and stop completely
 * for visitors who prefer reduced motion.
 */
export function WhatsAppWidget({ href, display }: WhatsAppWidgetProps) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Close on Escape or on a click outside the widget.
  useEffect(() => {
    if (!isOpen) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsOpen(false);
    };

    const onPointerDown = (event: MouseEvent | TouchEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("touchstart", onPointerDown);

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("touchstart", onPointerDown);
    };
  }, [isOpen]);

  return (
    <div
      ref={containerRef}
      className="fixed bottom-5 right-4 z-40 flex flex-col items-end gap-3 sm:bottom-6 sm:right-6"
    >
      {/* Options panel */}
      <div
        id="whatsapp-widget-panel"
        hidden={!isOpen}
        className={cn(
          "w-[17.5rem] origin-bottom-right overflow-hidden rounded-2xl border border-navy/10 bg-white shadow-2xl shadow-navy/20",
          "transition-transform duration-200 ease-out",
          isOpen ? "scale-100" : "scale-95",
        )}
      >
        <div className="flex items-start justify-between gap-3 bg-[#25D366] px-4 py-3 text-white">
          <div>
            <p className="text-sm font-bold leading-tight">Need a hand?</p>
            <p className="mt-0.5 text-xs text-white/85">
              {display || "Chat with the Fresh Fold team"}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setIsOpen(false)}
            aria-label="Close WhatsApp menu"
            className="-mr-1 -mt-1 inline-flex h-7 w-7 items-center justify-center rounded-full text-white/90 transition-colors hover:bg-white/20 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="space-y-2 p-3">
          <Link
            href="/order"
            onClick={() => setIsOpen(false)}
            className="flex items-center gap-3 rounded-xl border border-navy/10 bg-white px-3 py-2.5 transition-colors hover:border-teal/40 hover:bg-teal/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-teal/10 text-teal">
              <ShoppingBag className="h-4 w-4" aria-hidden="true" />
            </span>
            <span>
              <span className="block text-sm font-semibold text-navy">
                Order Us
              </span>
              <span className="block text-xs text-navy/55">
                Fill the online order form
              </span>
            </span>
          </Link>

          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setIsOpen(false)}
            className="flex items-center gap-3 rounded-xl border border-navy/10 bg-white px-3 py-2.5 transition-colors hover:border-[#25D366]/50 hover:bg-[#25D366]/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#25D366]"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#25D366]/10 text-[#1eb257]">
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
            </span>
            <span>
              <span className="block text-sm font-semibold text-navy">
                Direct Contact
              </span>
              <span className="block text-xs text-navy/55">
                Continue on WhatsApp
              </span>
            </span>
          </a>
        </div>
      </div>

      {/* Launcher */}
      <button
        type="button"
        onClick={() => setIsOpen((open) => !open)}
        aria-expanded={isOpen}
        aria-controls="whatsapp-widget-panel"
        aria-label={isOpen ? "Close WhatsApp menu" : "Open WhatsApp menu"}
        className="relative inline-flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lg shadow-[#25D366]/40 transition-transform duration-200 ease-out hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#25D366] focus-visible:ring-offset-2 focus-visible:ring-offset-bg active:scale-95"
      >
        {/* Wave rings — decoration only, behind the glyph */}
        <span
          aria-hidden="true"
          className="ff-wa-wave pointer-events-none absolute inset-0 rounded-full bg-[#25D366]"
        />
        <span
          aria-hidden="true"
          className="ff-wa-wave pointer-events-none absolute inset-0 rounded-full bg-[#25D366]"
          style={{ animationDelay: "1.2s" }}
        />

        <span className="relative">
          {isOpen ? (
            <X className="h-6 w-6" aria-hidden="true" />
          ) : (
            <WhatsAppIcon className="h-7 w-7" />
          )}
        </span>
      </button>
    </div>
  );
}
