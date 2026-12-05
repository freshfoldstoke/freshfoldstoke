import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { SectionHeading } from "@/components/ui/SectionHeading";

export const metadata: Metadata = {
  title: "About Us | Fresh Fold Stoke",
  description:
    "Located in Smallthorne, Stoke-on-Trent, Fresh Fold is a modern, premium laundrette designed to make your life easier.",
};

// Demo photography dropped into /public by the client. Swap the files (or these
// entries) for the final shop photos before launch — the layout needs no changes.
// A gallery-4.jpg can simply be appended here; the grid below reflows to 4-across.
const galleryImages = [
  {
    src: "/gallery-1.jpg",
    alt: "Fresh Fold shop front in Smallthorne, Stoke-on-Trent",
  },
  {
    src: "/gallery-2.jpg",
    alt: "High-capacity washing machines inside the Fresh Fold laundrette",
  },
  {
    src: "/gallery-3.jpg",
    alt: "Folding area and dryer wall at Fresh Fold",
  },
];

// Keep the row balanced whatever the photo count: 4 photos sit 4-across on
// desktop, 3 photos sit 3-across, and anything else stacks on small screens.
const galleryGridClass =
  galleryImages.length === 4
    ? "grid-cols-2 lg:grid-cols-4"
    : "grid-cols-1 sm:grid-cols-3";

export default function AboutPage() {
  return (
    <section data-ff-band="about" className="bg-bg">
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

        {/* Demo gallery — real shop photography to follow. */}
        <div className={`mt-12 grid gap-4 ${galleryGridClass}`}>
          {galleryImages.map((image) => (
            <div
              key={image.src}
              className="group relative aspect-[4/3] overflow-hidden rounded-2xl bg-navy/5 shadow-sm ring-1 ring-navy/5"
            >
              <Image
                src={image.src}
                alt={image.alt}
                fill
                sizes="(min-width: 640px) 33vw, 100vw"
                className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
              />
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
