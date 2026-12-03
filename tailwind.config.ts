// -----------------------------------------------------------------------------
// FreshFold Stoke — Tailwind palette
//
// This project uses Tailwind CSS v4, which is CSS-first. The *functional*
// color tokens live in `src/app/globals.css` inside the `@theme` block.
// This file mirrors the same palette for reference / legacy tooling so the
// values stay in one documented place.
// -----------------------------------------------------------------------------
const config = {
  content: ["./src/app/**/*.{ts,tsx}", "./src/components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        bg: "#F8F9FA", // page background (off-white)
        navy: {
          DEFAULT: "#1C2A38", // primary dark / text
          light: "#2B3A4A",
        },
        teal: {
          DEFAULT: "#4A90E2", // primary brand (buttons, links)
          dark: "#3A78C2",
        },
        sage: {
          DEFAULT: "#8A9A5B", // accent
          dark: "#6F7F47",
        },
      },
    },
  },
} as const;

export default config;
