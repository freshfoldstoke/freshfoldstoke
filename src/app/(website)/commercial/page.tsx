import type { Metadata } from "next";
import { Building2, CheckCircle2 } from "lucide-react";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Card } from "@/components/ui/Card";
import { CommercialForm } from "@/components/website/CommercialForm";

export const metadata: Metadata = {
  title: "Commercial Laundry | Fresh Fold Stoke",
  description:
    "Reliable commercial laundry services in Stoke-on-Trent for Airbnb hosts, hotels, restaurants, salons, gyms and more.",
};

const benefits = [
  "High-capacity machines for bulky loads and linen.",
  "Flexible scheduling that fits around your business.",
  "Friendly, local support in the heart of Stoke-on-Trent.",
  "Simple, transparent pricing with no hidden fees.",
];

const sectors = [
  "Airbnb & holiday lets",
  "Hotels & guest houses",
  "Restaurants & cafés",
  "Salons & spas",
  "Gyms & fitness studios",
  "Offices & clinics",
];

const quoteCta =
  "inline-flex h-11 items-center justify-center gap-2 rounded-full bg-teal px-6 " +
  "text-base font-semibold tracking-wide text-white shadow-lg shadow-teal/25 " +
  "transition-all duration-200 ease-out will-change-transform active:scale-[0.98] " +
  "hover:-translate-y-0.5 hover:bg-teal-dark hover:shadow-xl hover:shadow-teal/40 " +
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal " +
  "focus-visible:ring-offset-2 focus-visible:ring-offset-navy";

export default function CommercialPage() {
  return (
    <section data-ff-band="commercial" className="bg-bg">
      <div className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 lg:py-24">
        <SectionHeading
          eyebrow="Commercial Laundry"
          title="Your Business. Our Laundry Solutions."
          subtitle="Reliable, high-capacity laundry services for businesses across Stoke-on-Trent."
        />

        <div className="mt-12 grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          <Card>
            <h2 className="text-lg font-bold text-navy">
              Built for busy businesses
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-navy/70">
              From holiday lets to hospitality, we help local businesses keep
              their linen, towels and uniforms fresh — without the hassle of
              managing their own machines.
            </p>

            <ul className="mt-5 space-y-3">
              {benefits.map((benefit) => (
                <li
                  key={benefit}
                  className="flex items-start gap-3 text-sm text-navy"
                >
                  <CheckCircle2
                    className="mt-0.5 h-5 w-5 shrink-0 text-teal"
                    aria-hidden="true"
                  />
                  {benefit}
                </li>
              ))}
            </ul>
          </Card>

          <Card className="flex flex-col items-start justify-center bg-navy text-white">
            <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/10 text-teal">
              <Building2 className="h-6 w-6" aria-hidden="true" />
            </span>
            <h2 className="mt-5 text-xl font-bold text-white">Request a quote</h2>
            <p className="mt-2 text-sm leading-relaxed text-white/70">
              Tell us about your business and your weekly laundry volume, and
              our team will put together a tailored quote.
            </p>
            <a href="#commercial-quote" className={`${quoteCta} mt-6`}>
              Request a Quote
            </a>
          </Card>
        </div>

        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {sectors.map((sector) => (
            <Card key={sector} className="flex items-center gap-3 p-5">
              <CheckCircle2
                className="h-5 w-5 shrink-0 text-teal"
                aria-hidden="true"
              />
              <p className="text-sm font-medium text-navy">{sector}</p>
            </Card>
          ))}
        </div>

        <div
          id="commercial-quote"
          className="mt-16 scroll-mt-24 rounded-3xl border border-navy/5 bg-white p-6 shadow-sm sm:p-10"
        >
          <SectionHeading
            eyebrow="Request a Quote"
            title="Tell us about your business"
            subtitle="Share a few details and our team will get back to you with a tailored commercial laundry quote."
          />

          <div className="mt-10">
            <CommercialForm />
          </div>
        </div>
      </div>
    </section>
  );
}
