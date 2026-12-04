import type { ReactNode } from "react";
import { Navbar } from "@/components/website/Navbar";
import { Footer } from "@/components/website/Footer";
import { TopBar } from "@/components/website/TopBar";
import { WhatsAppWidget } from "@/components/website/WhatsAppWidget";
import { getSiteSettings } from "@/lib/queries";
import { toWhatsAppHref } from "@/lib/data";
import { site } from "@/lib/site";

// TopBar, Navbar, Footer and the floating WhatsApp widget are shared chrome for
// every website route, so they live here once and automatically wrap all pages
// (Home, Pricing, Services, Order, ...).
// Everything reads its copy from the `site_settings` table; `getSiteSettings()`
// is cached and falls back to `src/lib/site.ts`, so pages stay static.
export default async function WebsiteLayout({
  children,
}: {
  children: ReactNode;
}) {
  const settings = await getSiteSettings();
  const whatsappDisplay = settings.whatsapp?.trim() || site.whatsapp.display;
  const whatsappHref = toWhatsAppHref(whatsappDisplay);

  return (
    <div className="flex min-h-screen flex-col bg-bg">
      <TopBar settings={settings} />
      <Navbar directionsUrl={settings.directions_url} />
      <main className="flex-1">{children}</main>
      <Footer settings={settings} />
      <WhatsAppWidget href={whatsappHref} display={whatsappDisplay} />
    </div>
  );
}
