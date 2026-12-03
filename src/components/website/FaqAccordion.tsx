"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

const faqs = [
  {
    question: "Do I need to bring my own detergent?",
    answer:
      "No — detergent, fabric softener and stain remover are all available to buy at the shop. If you prefer your own brand or a sensitive-skin formula, you're welcome to bring it along.",
  },
  {
    question: "How long does a wash take?",
    answer:
      "A standard wash cycle takes around 30–40 minutes, and drying usually takes 20–40 minutes depending on the size of the load and the fabrics. Most customers are in and out within an hour and a half.",
  },
  {
    question: "Do you offer collection and delivery?",
    answer:
      "Fresh Fold is a self-service laundrette, so most customers pop in and use the machines themselves. For business and commercial customers we can discuss collection and delivery — get in touch and we'll let you know what's available for your area.",
  },
  {
    question: "Can I wash duvets and bedding?",
    answer:
      "Yes. Our oversized machines comfortably take single and double duvets, as well as blankets, throws and full bedding sets — the kind of load that simply won't fit in a home washer.",
  },
  {
    question: "Do I need to book a machine?",
    answer:
      "No booking is needed for self-service visits — just turn up during our opening hours. Machines are available on a first-come, first-served basis, and our team is on hand if you need a hand choosing one.",
  },
  {
    question: "What are your opening hours?",
    answer:
      "We're open seven days a week. You'll find our current opening hours, address and directions on the Contact page.",
  },
];

/**
 * Accessible FAQ accordion.
 * One panel open at a time; the first question starts expanded.
 */
export function FaqAccordion() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="space-y-3">
      {faqs.map((faq, index) => {
        const isOpen = openIndex === index;

        return (
          <div
            key={faq.question}
            className="overflow-hidden rounded-2xl border border-navy/10 bg-white shadow-sm"
          >
            <h3>
              <button
                type="button"
                id={`faq-question-${index}`}
                aria-expanded={isOpen}
                aria-controls={`faq-answer-${index}`}
                onClick={() => setOpenIndex(isOpen ? null : index)}
                className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition-colors hover:bg-teal/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-teal"
              >
                <span className="text-base font-semibold text-navy">
                  {faq.question}
                </span>
                <ChevronDown
                  className={cn(
                    "h-5 w-5 shrink-0 text-teal transition-transform duration-200",
                    isOpen && "rotate-180",
                  )}
                  aria-hidden="true"
                />
              </button>
            </h3>

            <div
              id={`faq-answer-${index}`}
              role="region"
              aria-labelledby={`faq-question-${index}`}
              hidden={!isOpen}
              className="px-5 pb-5 text-sm leading-relaxed text-navy/70"
            >
              {faq.answer}
            </div>
          </div>
        );
      })}
    </div>
  );
}
