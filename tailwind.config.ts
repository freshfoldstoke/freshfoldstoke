// -----------------------------------------------------------------------------
// FreshFold Stoke — Tailwind palette
//
// This project uses Tailwind CSS v4, which is CSS-first. The *functional*
// color tokens live in `src/app/globals.css` inside the `@theme inline` block and
// point at CSS variables (`--ff-*`), because Admin → Settings → "Website
// Appearance" switches the whole palette at runtime (see `src/lib/themes.ts`).
// This file mirrors the **default (Classic)** palette for reference / legacy
// tooling so the values stay in one documented place.
// -----------------------------------------------------------------------------
const config = {
  content: ["./src/app/**/*.{ts,tsx}", "./src/components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        bg: "var(--ff-bg)", // page background (off-white, tints per theme)
        navy: {
          DEFAULT: "var(--ff-navy)", // primary dark / text / sidebar
          light: "var(--ff-navy-light)",
        },
        teal: {
          DEFAULT: "var(--ff-teal)", // primary brand (buttons, links)
          dark: "var(--ff-teal-dark)",
        },
        sage: {
          DEFAULT: "var(--ff-sage)", // accent
          dark: "var(--ff-sage-dark)",
        },
      },
    },
  },
} as const;

export default config;
