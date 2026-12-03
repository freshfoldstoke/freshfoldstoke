import Link from "next/link";
import { Bed, Layers, WashingMachine, Wind } from "lucide-react";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Card } from "@/components/ui/Card";

const plans = [
  { icon: WashingMachine, name: "Wash", price: "£TBC", note: "per wash cycle" },
  { icon: Wind, name: "Dry", price: "£TBC", note: "per dry cycle" },
  { icon: Layers, name: "Large Load", price: "£TBC", note: "extra-large drum" },
  { icon: Bed, name: "Duvet", price: "£TBC", note: "duvets & bedding" },
];

const cardCta =
  "inline-flex h-10 w-full items-center justify-center gap-2 rounded-full bg-teal px-5 " +
  "text-sm font-semibold tracking-wide text-white shadow-lg shadow-teal/30 " +
  "transition-all duration-200 ease-out will-change-transform active:scale-[0.98] " +
  "hover:-translate-y-0.5 hover:bg-teal-dark hover:shadow-xl hover:shadow-teal/40 " +
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal " +
  "focus-visible:ring-offset-2 focus-visible:ring-offset-bg";

/**
 * Section 6 - Pricing Preview.
 * Four cards with placeholder prices (£TBC) linking to the full pricing page.
 */
export function PricingPreview() {
  return (
    <section className="bg-bg">
      <div className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 lg:py-24">
        <SectionHeading
          eyebrow="Pricing"
          title="Transparent Pricing"
          subtitle="Simple, affordable pricing with no hidden fees."
        />

        <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {plans.map(({ icon: Icon, name, price, note }) => (
            <Card
              key={name}
              className="flex h-full flex-col items-center text-center transition-all duration-200 ease-out hover:-translate-y-1 hover:shadow-lg"
            >
              <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-teal/10 text-teal">
                <Icon className="h-6 w-6" aria-hidden="true" />
              </span>

              <h3 className="mt-5 text-lg font-bold text-navy">{name}</h3>

              <p className="mt-3 text-3xl font-extrabold tracking-tight text-navy">
                {price}
              </p>
              <p className="mt-1 text-xs font-medium uppercase tracking-wide text-navy/50">
                {note}
              </p>

              <div className="mt-auto w-full pt-6">
                <Link href="/pricing" className={cardCta}>
                  View Full Pricing
                </Link>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
