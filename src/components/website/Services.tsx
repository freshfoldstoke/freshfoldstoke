import { Bed, Droplets, Layers, Wind } from "lucide-react";
import { SectionHeading } from "@/components/ui/SectionHeading";

const services = [
  {
    icon: Droplets,
    title: "Self-Service Washing",
    description:
      "Take control with our easy-to-use washing machines — perfect for a quick, affordable wash.",
  },
  {
    icon: Wind,
    title: "Self-Service Drying",
    description:
      "High-efficiency dryers that leave your clothes warm, dry and ready to go in no time.",
  },
  {
    icon: Layers,
    title: "Large-Load Washing",
    description:
      "Extra-large drums built for bigger loads, busy families and bulky everyday items.",
  },
  {
    icon: Bed,
    title: "Duvet & Bedding Washing",
    description:
      "Give duvets, blankets and bedding a deep, refreshing clean in our oversized machines.",
  },
];

/**
 * Section 3 - Our Services.
 * Four premium cards with subtle hover lift + shadow.
 */
export function Services() {
  return (
    <section className="bg-bg">
      <div className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 lg:py-24">
        <SectionHeading
          eyebrow="Our Services"
          title="Everything your laundry needs"
          subtitle="From everyday washes to bulky duvets, our modern machines and friendly team make laundry effortless."
        />

        <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {services.map(({ icon: Icon, title, description }) => (
            <article
              key={title}
              className="group flex flex-col rounded-2xl border border-navy/5 bg-white p-6 shadow-sm transition-all duration-200 ease-out hover:-translate-y-1 hover:shadow-xl hover:shadow-navy/10"
            >
              <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-teal/10 text-teal transition-colors duration-200 group-hover:bg-teal group-hover:text-white">
                <Icon className="h-6 w-6" aria-hidden="true" />
              </span>

              <h3 className="mt-5 text-lg font-bold text-navy">{title}</h3>

              <p className="mt-2 text-sm leading-relaxed text-navy/70">
                {description}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
