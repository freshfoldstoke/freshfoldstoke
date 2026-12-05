import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Bed, Droplets, Layers, Wind } from "lucide-react";
import { Services } from "@/components/website/Services";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Card } from "@/components/ui/Card";

export const metadata: Metadata = {
  title: "Our Services | Fresh Fold Stoke",
  description:
    "Self-service washing, self-service drying, large-load washes and duvet cleaning at Fresh Fold in Stoke-on-Trent. Modern, high-capacity machines for every load.",
};

const serviceDetails = [
  {
    icon: Droplets,
    title: "Self-Service Washing",
    paragraphs: [
      "Choose your machine, load your laundry and select the cycle that suits your fabrics. Our washers are simple to operate and take the hassle out of laundry day.",
      "Perfect for everyday clothes, school uniforms and weekly family washes — with no need to own or maintain a machine at home.",
    ],
  },
  {
    icon: Wind,
    title: "Self-Service Drying",
    paragraphs: [
      "Our high-efficiency dryers are ideal for finishing off a wash, or for refreshing items that don't need washing at all.",
      "Pick the drying time you need, from a quick refresh to a full dry for heavier loads like towels and bedding.",
    ],
  },
  {
    icon: Layers,
    title: "Large-Load Washing",
    paragraphs: [
      "When the basket is overflowing, our large-load machines are built for the job — bigger drums for bigger washes.",
      "Great for family laundry, towels, workwear and bulky everyday items that won't fit in a standard home washer.",
    ],
  },
  {
    icon: Bed,
    title: "Duvet & Bedding Washing",
    paragraphs: [
      "Duvets, blankets, throws and bedding need room to move, so our oversized machines give them a deep, refreshing clean.",
      "Ideal for seasonal changes, guest rooms and holiday lets — a simple way to keep bedding fresh without a trip to the dry cleaners.",
    ],
  },
];

export default function ServicesPage() {
  return (
    <>
      <Services />

      <section data-ff-band="services-detail" className="bg-white">
        <div className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 lg:py-24">
          <SectionHeading
            eyebrow="In Detail"
            title="Our Services in Detail"
            subtitle="Everything we offer, and what each service is best for."
          />

          <div className="mt-12 grid gap-6 sm:grid-cols-2">
            {serviceDetails.map(({ icon: Icon, title, paragraphs }) => (
              <Card key={title} className="flex flex-col">
                <div className="flex items-center gap-3">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-teal/10 text-teal">
                    <Icon className="h-6 w-6" aria-hidden="true" />
                  </span>
                  <h3 className="text-lg font-bold text-navy">{title}</h3>
                </div>

                {paragraphs.map((paragraph) => (
                  <p
                    key={paragraph}
                    className="mt-3 text-sm leading-relaxed text-navy/70"
                  >
                    {paragraph}
                  </p>
                ))}
              </Card>
            ))}
          </div>

          <div className="mt-10 rounded-2xl border border-teal/20 bg-teal/5 px-6 py-5 text-center">
            <p className="text-sm leading-relaxed text-navy/70">
              Not sure which machine to use? Just ask a member of the team —
              we&apos;re always happy to help.
            </p>
            <Link
              href="/pricing"
              className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-teal transition-colors hover:text-teal-dark"
            >
              View our pricing
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
