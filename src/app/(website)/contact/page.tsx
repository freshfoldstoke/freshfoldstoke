import type { Metadata } from "next";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Card } from "@/components/ui/Card";
import { ContactForm } from "@/components/website/ContactForm";
import { VisitUs } from "@/components/website/VisitUs";

export const metadata: Metadata = {
  title: "Contact Us | Fresh Fold Stoke",
  description:
    "Get in touch with Fresh Fold Laundry in Stoke-on-Trent. Find our address, opening hours, phone number and send us a message.",
};

export default function ContactPage() {
  return (
    <>
      <section data-ff-band="contact" className="bg-white">
        <div className="mx-auto w-full max-w-3xl px-4 py-16 sm:px-6 lg:py-24">
          <SectionHeading
            eyebrow="Contact"
            title="Get in Touch"
            subtitle="Have a question about our laundry services? Send us a message and we'll get back to you as soon as possible."
          />

          <Card className="mt-12 p-6 sm:p-8">
            <ContactForm />
          </Card>
        </div>
      </section>

      {/* Reuse the homepage Visit Us block so address, hours and map appear here too. */}
      <VisitUs />
    </>
  );
}
