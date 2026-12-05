import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { getSiteSettings } from "@/lib/queries";
import { parseSiteTheme, SITE_THEME_KEY } from "@/lib/themes";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title:
    "Fresh Fold Stoke | Laundrette in Smallthorne, Stoke-on-Trent",
  description:
    "Fresh Fold is a modern, premium laundrette in Smallthorne, Stoke-on-Trent — self-service and full-service laundry, dry cleaning and commercial linen, all at straightforward prices.",
};

/**
 * `data-theme` comes from `site_settings.theme` (Admin → Settings → "Website
 * Appearance"). The palettes are CSS variables in `globals.css`, so the attribute
 * alone re-skins the website and the admin panel — Classic when the row is
 * missing, because `parseSiteTheme()` always falls back.
 */
export default async function RootLayout({ children }: LayoutProps<"/">) {
  const settings = await getSiteSettings();
  const theme = parseSiteTheme(settings[SITE_THEME_KEY]);

  return (
    <html
      lang="en"
      data-theme={theme}
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
