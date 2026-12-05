import { Star } from "lucide-react";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Card } from "@/components/ui/Card";

// TODO: replace with the Google Business Profile review URL.
const GOOGLE_REVIEW_URL = "#";

const reviews = [
  {
    quote:
      "Amazing experience every single time. The machines are spotless and there's always someone friendly around to help.",
    name: "Sarah M.",
    initial: "S",
  },
  {
    quote:
      "Fast, clean and really affordable. I had my duvets washed and dried in no time — highly recommend Fresh Fold!",
    name: "James T.",
    initial: "J",
  },
  {
    quote:
      "The best laundrette in Stoke-on-Trent. Big machines, free Wi-Fi and a lovely seating area while you wait.",
    name: "Aisha K.",
    initial: "A",
  },
];

const starSlots = [0, 1, 2, 3, 4];

const reviewCta =
  "inline-flex h-11 items-center justify-center gap-2 rounded-full bg-teal px-6 " +
  "text-base font-semibold tracking-wide text-white shadow-lg shadow-teal/30 " +
  "transition-all duration-200 ease-out will-change-transform active:scale-[0.98] " +
  "hover:-translate-y-0.5 hover:bg-teal-dark hover:shadow-xl hover:shadow-teal/40 " +
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal " +
  "focus-visible:ring-offset-2 focus-visible:ring-offset-bg";

/**
 * Section 7 - Testimonials / Reviews.
 * Placeholder 5-star reviews styled like Google reviews (to be wired to Google later).
 */
export function Testimonials() {
  return (
    <section data-ff-band="testimonials" className="bg-white">
      <div className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 lg:py-24">
        <SectionHeading
          eyebrow="Reviews"
          title="What Our Customers Say"
          subtitle="Real feedback from happy customers across Stoke-on-Trent."
        />

        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
          {reviews.map((review) => (
            <Card
              key={review.name}
              className="flex h-full flex-col gap-4 bg-bg"
            >
              <div
                className="flex items-center gap-1 text-amber-400"
                role="img"
                aria-label="Rated 5 out of 5 stars"
              >
                {starSlots.map((slot) => (
                  <Star
                    key={slot}
                    className="h-4 w-4 fill-current"
                    aria-hidden="true"
                  />
                ))}
              </div>

              <p className="text-sm leading-relaxed text-navy/80">
                &ldquo;{review.quote}&rdquo;
              </p>

              <div className="mt-auto flex items-center gap-3 pt-2">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-teal/10 text-sm font-bold text-teal">
                  {review.initial}
                </span>
                <div>
                  <p className="text-sm font-semibold text-navy">
                    {review.name}
                  </p>
                  <p className="text-xs text-navy/50">Google review</p>
                </div>
              </div>
            </Card>
          ))}
        </div>

        <div className="mt-12 flex justify-center">
          <a
            href={GOOGLE_REVIEW_URL}
            target="_blank"
            rel="noopener noreferrer"
            className={reviewCta}
          >
            <Star className="h-4 w-4 fill-current" aria-hidden="true" />
            Leave a Review
          </a>
        </div>
      </div>
    </section>
  );
}
