import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Camera } from "lucide-react";
import { SectionHeading } from "@/components/ui/SectionHeading";

export const metadata: Metadata = {
  title: "About Us | Fresh Fold Stoke",
  description:
    "Located in Smallthorne, Stoke-on-Trent, Fresh Fold is a modern, premium laundrette designed to make your life easier.",
};

// TODO: replace these placeholders with real shop photography.
const gallerySlots = [
  "Shop front",
  "Washing machines",
  "Dryer wall",
  "Folding area",
  "Detergent shelf",
  "Duvet drum",
];

export default function AboutPage() {
  return (
    <section className="bg-bg">
      <div className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 lg:py-24">
        <SectionHeading eyebrow="About Us" title="About Fresh Fold" />

        <div className="mx-auto mt-8 max-w-3xl space-y-4 text-center">
          <p className="text-base leading-relaxed text-navy/70 sm:text-lg">
            Located in Smallthorne, Stoke-on-Trent, Fresh Fold is a modern,
            premium laundrette designed to make your life easier.
          </p>
          <p className="text-base leading-relaxed text-navy/70">
            We combine high-capacity machines with straightforward pricing and
            friendly, local support — whether you&apos;re washing a weekly family
            load, a set of duvets or your business linen.
          </p>
        </div>

        {/* Gallery placeholders — swap for real photos before launch. */}
        <div className="mt-12 grid grid-cols-2 gap-4 sm:grid-cols-3">
          {gallerySlots.map((slot) => (
            <div
              key={slot}
              className="flex aspect-[4/3] flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-navy/15 bg-white text-navy/30"
            >
              <Camera className="h-6 w-6" aria-hidden="true" />
              <span className="px-2 text-center text-xs font-medium">
                {slot} — photo coming soon
              </span>
            </div>
          ))}
        </div>

        <div className="mt-10 text-center">
          <Link
            href="/contact"
            className="inline-flex items-center gap-2 text-sm font-semibold text-teal transition-colors hover:text-teal-dark"
          >
            Come and say hello
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
