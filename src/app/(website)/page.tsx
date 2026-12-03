import { Hero } from "@/components/website/Hero";
import { TrustBar } from "@/components/website/TrustBar";
import { GalleryShowcase } from "@/components/website/GalleryShowcase";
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

      {/* Section 9 - Commercial Laundry */}
      <CommercialCTA />

      {/* Section 10 - Visit Us (Contact / Map) */}
      <VisitUs />
    </>
  );
}
