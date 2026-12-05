import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Droplets, Sparkles } from "lucide-react";
import { HowItWorks } from "@/components/website/HowItWorks";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Card } from "@/components/ui/Card";

export const metadata: Metadata = {
  title: "How It Works | Fresh Fold Stoke",
  description:
    "Getting your laundry done at Fresh Fold in Stoke-on-Trent is as easy as 1-2-3-4. See what to bring, the detergents we stock and our top laundry tips.",
};

const whatToBring = [
  "Your laundry, sorted into separate loads",
  "A bag or basket to carry it home",
  "Your own detergent, if you prefer a particular brand",
  "Payment for the machines",
];

const laundryTips = [
  "Check pockets and zip up jackets before washing",
  "Wash whites and colours separately",
  "Don't overload the drum — clothes need room to move",
  "Dry promptly to keep laundry fresh and crease-free",
];

export default function HowItWorksPage() {
  return (
    <>
      <HowItWorks />

      <section data-ff-band="how-detail" className="bg-white">
        <div className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 lg:py-24">
          <SectionHeading
            eyebrow="Good to Know"
            title="Before You Visit"
            subtitle="A few simple things to make your first trip to Fresh Fold as easy as possible."
          />

          <div className="mt-12 grid gap-6 lg:grid-cols-3">
            <Card className="flex flex-col">
              <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-teal/10 text-teal">
                <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
              </span>
              <h3 className="mt-5 text-lg font-bold text-navy">What to Bring</h3>
              <ul className="mt-3 space-y-2">
                {whatToBring.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2 text-sm leading-relaxed text-navy/70"
                  >
                    <CheckCircle2
                      className="mt-0.5 h-4 w-4 shrink-0 text-teal"
                      aria-hidden="true"
                    />
                    {item}
                  </li>
                ))}
              </ul>
            </Card>

            <Card className="flex flex-col">
              <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-teal/10 text-teal">
                <Droplets className="h-6 w-6" aria-hidden="true" />
              </span>
              <h3 className="mt-5 text-lg font-bold text-navy">
                Detergents Available
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-navy/70">
                Forgotten yours? Don&apos;t worry — detergent, fabric softener
                and stain remover are all available to buy at the shop.
              </p>
              <p className="mt-3 text-sm leading-relaxed text-navy/70">
                Prefer your own brand or a sensitive-skin formula? You&apos;re
                very welcome to bring it along.
              </p>
            </Card>

            <Card className="flex flex-col">
              <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-teal/10 text-teal">
                <Sparkles className="h-6 w-6" aria-hidden="true" />
              </span>
              <h3 className="mt-5 text-lg font-bold text-navy">Laundry Tips</h3>
              <ul className="mt-3 space-y-2">
                {laundryTips.map((tip) => (
                  <li
                    key={tip}
                    className="flex items-start gap-2 text-sm leading-relaxed text-navy/70"
                  >
                    <CheckCircle2
                      className="mt-0.5 h-4 w-4 shrink-0 text-teal"
                      aria-hidden="true"
                    />
                    {tip}
                  </li>
                ))}
              </ul>
            </Card>
          </div>

          <div className="mt-10 text-center">
            <Link
              href="/pricing"
              className="inline-flex items-center gap-2 text-sm font-semibold text-teal transition-colors hover:text-teal-dark"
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
