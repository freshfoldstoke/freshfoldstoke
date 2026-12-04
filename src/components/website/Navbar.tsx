"use client";

import { useState } from "react";
import Link from "next/link";
import { BrandMark } from "@/components/brand/BrandMark";
import { MapPin, Menu, X } from "lucide-react";

const DIRECTIONS_URL =
  "https://www.google.com/maps/search/?api=1&query=FreshFold+Laundry+Stoke-on-Trent";

const navLinks = [
  { href: "/", label: "Home" },
  { href: "/services", label: "Services" },
  { href: "/pricing", label: "Pricing" },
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

export function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const closeMenu = () => setIsOpen(false);

  return (
    <header className="sticky top-0 z-50 border-b border-navy/10 bg-bg/80 backdrop-blur-md">
      <nav className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        {/* Logo — wordmark only; the full cut-out logo sits at the top of the hero */}
        <Link
          href="/"
          onClick={closeMenu}
          aria-label="Fresh Fold Stoke — home"
          className="shrink-0 rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
        >
          <BrandMark variant="wordmark" />
        </Link>

        {/* Desktop nav links */}
        <ul className="hidden items-center gap-5 lg:flex">
          {navLinks.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                className="text-sm font-medium text-navy/70 transition-colors hover:text-teal"
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>

        {/* Desktop: Get Directions (prominent teal) */}
        <div className="hidden items-center lg:flex">
          <a
            href={DIRECTIONS_URL}
            target="_blank"
            rel="noopener noreferrer"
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
          <ul className="mx-auto flex max-w-6xl flex-col gap-1 px-4 py-3 sm:px-6">
            {navLinks.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  onClick={closeMenu}
                  className="block rounded-lg px-3 py-2 text-base font-medium text-navy/80 transition-colors hover:bg-navy/5 hover:text-teal"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>

          <div className="mx-auto max-w-6xl px-4 pb-4 sm:px-6">
            <a
              href={DIRECTIONS_URL}
              target="_blank"
              rel="noopener noreferrer"
              onClick={closeMenu}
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
