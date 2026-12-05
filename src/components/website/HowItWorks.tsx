import { SectionHeading } from "@/components/ui/SectionHeading";
import { Card } from "@/components/ui/Card";

const steps = [
  {
    number: "01",
    title: "Visit Fresh Fold",
    description:
      "Bring your laundry to our conveniently located laundrette.",
  },
  {
    number: "02",
    title: "Choose Your Machine",
    description: "Select the appropriate machine for your laundry load.",
  },
  {
    number: "03",
    title: "Wash & Dry",
    description:
      "Enjoy our modern laundry facilities while your washing is completed.",
  },
  {
    number: "04",
    title: "Leave Fresh",
    description:
      "Collect your clean laundry and enjoy the rest of your day.",
  },
];

/**
 * Section 4 - How It Works.
 * A horizontal 4-step timeline (stacks to one column on mobile).
 */
export function HowItWorks() {
  return (
    <section data-ff-band="how" className="bg-bg">
      <div className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 lg:py-24">
        <SectionHeading
          eyebrow="Simple Process"
          title="How It Works"
          subtitle="Getting your laundry done is as easy as 1-2-3-4"
        />

        <div className="relative mt-12">
          {/* Horizontal timeline line (desktop only) */}
          <div
            className="pointer-events-none absolute inset-x-0 top-8 hidden h-px bg-navy/10 lg:block"
            aria-hidden="true"
          />

          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((step) => (
              <div
                key={step.number}
                className="flex flex-col items-center text-center"
              >
                <span className="relative z-10 flex h-16 w-16 items-center justify-center rounded-full bg-teal text-xl font-extrabold tracking-tight text-white shadow-lg shadow-teal/30">
                  {step.number}
                </span>

                <Card className="mt-6 w-full">
                  <h3 className="text-lg font-bold text-navy">{step.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-navy/70">
                    {step.description}
                  </p>
                </Card>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
