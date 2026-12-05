import Link from "next/link";
import { Card } from "@/components/ui/Card";
import { Hero } from "@/components/website/Hero";
import { TrustBar } from "@/components/website/TrustBar";
import { GalleryShowcase } from "@/components/website/GalleryShowcase";
import { Services } from "@/components/website/Services";
import { HowItWorks } from "@/components/website/HowItWorks";
import { WhyChooseUs } from "@/components/website/WhyChooseUs";
import { PricingPreview } from "@/components/website/PricingPreview";
import { Testimonials } from "@/components/website/Testimonials";
import { CommercialCTA } from "@/components/website/CommercialCTA";
import { OrderTracking } from "@/components/website/OrderTracking";
import { VisitUs } from "@/components/website/VisitUs";

export default function HomePage() {
  return (
    <>
      <Hero />

      {/* Section 2 - Trust Bar */}
      <TrustBar />

      {/* Section 3 - Photo Showcase (auto-shuffling, toggleable in Admin → Settings) */}
      <GalleryShowcase />

      {/* Section 4 - Services Overview */}
      <Services />

      {/* Section 5 - How It Works */}
      <HowItWorks />

      {/* Section 6 - Why Choose Us */}
      <WhyChooseUs />

      {/* Section 7 - Pricing Preview */}
      <PricingPreview />

      {/* Section 8 - Testimonials */}
      <Testimonials />

      {/* Section 9 - Order Us / Track Your Order */}
      <section data-ff-band="order" className="bg-white py-16 lg:py-20">
        <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
          <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,22rem)] lg:items-stretch">
            <Card className="p-6 sm:p-8">
              <OrderTracking />
            </Card>

            <Card className="flex flex-col justify-between bg-navy p-6 text-white sm:p-8">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-white/60">
                  Order online
                </p>
                <h2 className="mt-2 text-xl font-bold tracking-tight">
                  Tell us what needs cleaning
                </h2>
                <p className="mt-2 text-sm text-white/70">
                  Tick your items, see the running total and send it over in
                  under a minute. We confirm every order personally.
                </p>
              </div>

              <Link
                href="/order"
                className="mt-6 inline-flex h-11 items-center justify-center rounded-full bg-teal px-6 text-sm font-semibold tracking-wide text-white shadow-lg shadow-teal/30 transition-all duration-200 ease-out hover:-translate-y-0.5 hover:bg-teal-dark hover:shadow-xl hover:shadow-teal/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-navy"
              >
                Order Us
              </Link>
            </Card>
          </div>
        </div>
      </section>

      {/* Section 10 - Commercial Laundry */}
      <CommercialCTA />

      {/* Section 11 - Visit Us (Contact / Map) */}
      <VisitUs />
    </>
  );
}
