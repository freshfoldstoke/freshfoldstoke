import type { ReactNode } from "react";
import { Navbar } from "@/components/website/Navbar";
import { Footer } from "@/components/website/Footer";
import { getSiteSettings } from "@/lib/queries";

// Navbar and Footer are shared chrome for every website route, so they live
// here once and automatically wrap all pages (Home, Pricing, Services, ...).
// Both read their copy from the `site_settings` table; `getSiteSettings()` is
// cached and falls back to `src/lib/site.ts`, so pages stay static.
export default async function WebsiteLayout({
  children,
}: {
  children: ReactNode;
}) {
  const settings = await getSiteSettings();

  return (
    <div className="flex min-h-screen flex-col bg-bg">
      <Navbar directionsUrl={settings.directions_url} />
      <main className="flex-1">{children}</main>
      <Footer settings={settings} />
    </div>
  );
}
