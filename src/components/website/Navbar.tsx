"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { containerRail } from "@/lib/layout";
import { cn } from "@/lib/utils";
import { MapPin, Menu, X } from "lucide-react";

const navLinks = [
  { href: "/", label: "Home" },
  { href: "/services", label: "Services" },
  { href: "/pricing", label: "Pricing" },
  { href: "/order", label: "Order Us" },
  { href: "/how-it-works", label: "How It Works" },
  { href: "/commercial", label: "Commercial" },
  { href: "/about", label: "About" },
  { href: "/faqs", label: "FAQs" },
  { href: "/contact", label: "Contact" },
];

const directionsButton =
  "inline-flex h-10 items-center justify-center gap-2 rounded-full bg-teal px-5 " +
  "text-sm font-semibold tracking-wide text-white shadow-lg shadow-teal/30 " +
  "transition-all duration-200 ease-out will-change-transform active:scale-[0.98] " +
  "hover:-translate-y-0.5 hover:bg-teal-dark hover:shadow-xl hover:shadow-teal/40 " +
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal " +
  "focus-visible:ring-offset-2 focus-visible:ring-offset-bg";

/**
 * Sticky site header.
 *
 * `directionsUrl` comes from the `site_settings` table (see the website layout)
 * so the "Get Directions" button always matches the address in Admin → Settings.
 */
export function Navbar({ directionsUrl }: { directionsUrl: string }) {
  const [isOpen, setIsOpen] = useState(false);
  const closeMenu = () => setIsOpen(false);

  return (
    <header
      data-ff-band="header"
      className="sticky top-0 z-50 border-b border-navy/10 bg-bg/80 backdrop-blur-md"
    >
      <nav
        className={cn(
          containerRail,
          "flex h-16 items-center justify-between gap-4 sm:h-20",
        )}
      >
        {/* Logo — the shop's own lockup, left of the links. The PNG is a white
            background file, so `mix-blend-multiply` drops the white into the
            header (off-white, or the aqua gradient when the decoration is on)
            instead of showing a pale rectangle around the artwork.
            `ff-logo-link` / `ff-logo` are hooks for the Modern theme in
            `globals.css`: a slightly larger mark that beats like a heart when
            the logo is hovered or focused. */}
        <Link
          href="/"
          onClick={closeMenu}
          aria-label="Fresh Fold Stoke — home"
          className="ff-logo-link shrink-0 rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
        >
          <Image
            src="/logo2.png"
            alt="Fresh Fold Stoke"
            width={1536}
            height={1024}
            priority
            sizes="(min-width: 640px) 96px, 72px"
            className="ff-logo h-12 w-auto select-none mix-blend-multiply sm:h-16"
          />
        </Link>

        {/* Desktop nav links. `data-ff-nav` marks the wallpaper-friendly hooks
            the Modern theme turns into dark pills with a blue underline. */}
        <ul data-ff-nav="list" className="hidden items-center gap-5 lg:flex">
          {navLinks.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                data-ff-nav="link"
                className="text-sm font-medium text-navy/70 transition-colors hover:text-teal"
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>

        {/* Desktop: Get Directions (prominent teal). `shrink-0` keeps the pill
            out of the flex resolution, so its right edge always lands exactly on
            the container rail — the same line the hero poster ends on. */}
        <div className="hidden shrink-0 items-center lg:flex">
          <a
            href={directionsUrl}
            target="_blank"
            rel="noopener noreferrer"
            data-ff-nav="cta"
            className={directionsButton}
          >
            <MapPin className="h-4 w-4" aria-hidden="true" />
            Get Directions
          </a>
        </div>

        {/* Mobile: hamburger toggle */}
        <button
          type="button"
          onClick={() => setIsOpen((open) => !open)}
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-navy transition-colors hover:bg-navy/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal lg:hidden"
          aria-label={isOpen ? "Close menu" : "Open menu"}
          aria-expanded={isOpen}
          aria-controls="mobile-menu"
        >
          {isOpen ? (
            <X className="h-6 w-6" aria-hidden="true" />
          ) : (
            <Menu className="h-6 w-6" aria-hidden="true" />
          )}
        </button>
      </nav>

      {/* Mobile menu panel */}
      {isOpen && (
        <div
          id="mobile-menu"
          className="border-t border-navy/10 bg-bg lg:hidden"
        >
          <ul className={cn(containerRail, "flex flex-col gap-1 py-3")}>
            {navLinks.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  onClick={closeMenu}
                  data-ff-nav="link"
                  className="block rounded-lg px-3 py-2 text-base font-medium text-navy/80 transition-colors hover:bg-navy/5 hover:text-teal"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>

          <div className={cn(containerRail, "pb-4")}>
            <a
              href={directionsUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={closeMenu}
              data-ff-nav="cta"
              className={`${directionsButton} w-full`}
            >
              <MapPin className="h-4 w-4" aria-hidden="true" />
              Get Directions
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
