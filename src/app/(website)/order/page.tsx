import type { Metadata } from "next";
import Link from "next/link";
import { Clock, MessageCircle } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { OrderForm } from "@/components/website/OrderForm";
import { OrderTracking } from "@/components/website/OrderTracking";
import { activeOrderItems } from "@/lib/order-items";
import { getOrderCatalogue } from "@/lib/queries";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Order Us | Fresh Fold Stoke",
  description:
    "Place a laundry or dry cleaning order with Fresh Fold in Stoke-on-Trent. Choose your items and quantities, pick general or commercial rates, add your collection address and we'll confirm on WhatsApp.",
};

/**
 * Public order form.
 *
 * The item list and both rates (General / Commercial) come from the catalogue
 * the shop edits in Admin → Settings → "Order Items & Pricing" (cached, tagged
 * `order-items`); hidden items are filtered out before they reach the browser.
 * The form itself is a client component that posts to `/api/send-enquiry` with
 * `type: "order"`, which re-prices the selection, stores the order in
 * `enquiries` and emails the shop.
 */
export default async function OrderPage() {
  const items = activeOrderItems(await getOrderCatalogue());

  return (
    <>
      <section data-ff-band="order" className="bg-white">
        <div className="mx-auto w-full max-w-3xl px-4 py-16 sm:px-6 lg:py-24">
          <SectionHeading
            eyebrow="Order Us"
            title="Place Your Order"
            subtitle="Tick what you need cleaned, tell us where to collect and we'll confirm your order on WhatsApp."
          />

          <Card className="mt-12 p-6 sm:p-8">
            <OrderForm items={items} />
          </Card>

          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <Card className="flex items-start gap-3 p-5">
              <MessageCircle
                className="mt-0.5 h-5 w-5 shrink-0 text-[#25D366]"
                aria-hidden="true"
              />
              <div>
                <p className="text-sm font-semibold text-navy">
                  Prefer WhatsApp?
                </p>
                <p className="mt-1 text-sm text-navy/60">
                  Message us on {site.whatsapp.display} and we&apos;ll take your
                  order from there.
                </p>
                <a
                  href={site.whatsapp.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2 inline-block text-sm font-semibold text-teal hover:text-teal-dark"
                >
                  Open WhatsApp →
                </a>
              </div>
            </Card>

            <Card className="flex items-start gap-3 p-5">
              <Clock
                className="mt-0.5 h-5 w-5 shrink-0 text-teal"
                aria-hidden="true"
              />
              <div>
                <p className="text-sm font-semibold text-navy">
                  Collection &amp; opening hours
                </p>
                <p className="mt-1 text-sm text-navy/60">
                  We collect across Stoke on Trent — open 7 days a week.
                </p>
                <Link
                  href="/contact"
                  className="mt-2 inline-block text-sm font-semibold text-teal hover:text-teal-dark"
                >
                  See opening hours →
                </Link>
              </div>
            </Card>
          </div>
        </div>
      </section>

      {/* Already ordered? Look the reference up. */}
      <section data-ff-band="order-tracking" className="bg-bg">
        <div className="mx-auto w-full max-w-3xl px-4 pb-16 sm:px-6 lg:pb-24">
          <Card className="p-6 sm:p-8">
            <OrderTracking />
          </Card>
        </div>
      </section>
    </>
  );
}
