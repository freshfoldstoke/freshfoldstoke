import { CheckCircle2 } from "lucide-react";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Card } from "@/components/ui/Card";

const points = [
  "Modern commercial-grade equipment.",
  "Comfortable customer seating.",
  "Clean and welcoming surroundings.",
  "Transparent pricing.",
  "Large-capacity washing machines.",
  "Convenient laundry experience.",
];

/**
 * Section 5 - Why Choose Fresh Fold?
 * A clean 1/2/3-column grid of benefits with tick icons.
 */
export function WhyChooseUs() {
  return (
    <section data-ff-band="why" className="bg-white">
      <div className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 lg:py-24">
        <SectionHeading
          eyebrow="Why Choose Us"
          title="Why Choose Fresh Fold?"
          subtitle="Here's what makes Fresh Fold the easy choice for laundry in Stoke-on-Trent."
        />

        <div className="mt-12 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {points.map((point) => (
            <Card
              key={point}
              className="flex items-start gap-3 bg-bg p-5 transition-all duration-200 ease-out hover:-translate-y-0.5 hover:shadow-md"
            >
              <CheckCircle2
                className="mt-0.5 h-5 w-5 shrink-0 text-teal"
                aria-hidden="true"
              />
              <p className="text-sm font-medium text-navy">{point}</p>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
