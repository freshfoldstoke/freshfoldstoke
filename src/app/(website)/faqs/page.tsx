import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { FaqAccordion } from "@/components/website/FaqAccordion";

export const metadata: Metadata = {
  title: "FAQs | Fresh Fold Stoke",
  description:
    "Answers to common questions about Fresh Fold laundry in Stoke-on-Trent — detergents, wash times, duvets, booking and collection and delivery.",
};

export default function FaqsPage() {
  return (
    <section data-ff-band="faqs" className="bg-bg">
      <div className="mx-auto w-full max-w-3xl px-4 py-16 sm:px-6 lg:py-24">
        <SectionHeading
          eyebrow="FAQs"
          title="Frequently Asked Questions"
          subtitle="Everything you need to know before your first visit. Can't find your answer? Get in touch — we're happy to help."
        />

        <div className="mt-12">
          <FaqAccordion />
        </div>

        <div className="mt-10 rounded-2xl border border-navy/5 bg-white px-6 py-6 text-center shadow-sm">
          <p className="text-sm leading-relaxed text-navy/70">
            Still have a question? Our friendly team is on hand to help.
          </p>
          <Link
            href="/contact"
            className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-teal transition-colors hover:text-teal-dark"
          >
            Contact us
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
