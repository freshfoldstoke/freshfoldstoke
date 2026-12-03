import { Hero } from "@/components/website/Hero";
import { TrustBar } from "@/components/website/TrustBar";
import { Services } from "@/components/website/Services";
import { HowItWorks } from "@/components/website/HowItWorks";
import { WhyChooseUs } from "@/components/website/WhyChooseUs";
import { PricingPreview } from "@/components/website/PricingPreview";
import { Testimonials } from "@/components/website/Testimonials";
import { CommercialCTA } from "@/components/website/CommercialCTA";
import { VisitUs } from "@/components/website/VisitUs";

export default function HomePage() {
  return (
    <>
      <Hero />

      {/* Section 2 - Trust Bar */}
      <TrustBar />

      {/* Section 3 - Services Overview */}
      <Services />

      {/* Section 4 - How It Works */}
      <HowItWorks />

      {/* Section 5 - Why Choose Us */}
      <WhyChooseUs />

      {/* Section 6 - Pricing Preview */}
      <PricingPreview />

      {/* Section 7 - Testimonials */}
      <Testimonials />

      {/* Section 8 - Commercial Laundry */}
      <CommercialCTA />

      {/* Section 9 - Visit Us (Contact / Map) */}
      <VisitUs />
    </>
  );
}
