import { Clock, Layers, Leaf, Sparkles } from "lucide-react";

const items = [
  { icon: Sparkles, label: "Modern Laundry Equipment" },
  { icon: Layers, label: "Large Capacity Machines" },
  { icon: Leaf, label: "Clean & Comfortable Environment" },
  { icon: Clock, label: "Convenient Self-Service" },
];

/**
 * Section 2 - Trust Bar.
 * A simple, clean strip of four reassuring selling points.
 */
export function TrustBar() {
  return (
    <section data-ff-band="trust" className="border-y border-navy/5 bg-white">
      <div className="mx-auto grid w-full max-w-6xl grid-cols-1 gap-5 px-4 py-10 sm:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:gap-8">
        {items.map(({ icon: Icon, label }) => (
          <div key={label} className="flex items-center gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-teal/10 text-teal">
              <Icon className="h-5 w-5" aria-hidden="true" />
            </span>
            <p className="text-sm font-semibold text-navy">{label}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
