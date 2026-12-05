import { cn } from "@/lib/utils";

interface SectionHeadingProps {
  /** Small uppercase label shown above the title, e.g. "Our Services". */
  eyebrow?: string;
  title: string;
  subtitle?: string;
  className?: string;
}

/**
 * Centered section heading used across the site.
 * Renders an optional eyebrow label, a large title and an optional subtitle.
 */
export function SectionHeading({
  eyebrow,
  title,
  subtitle,
  className,
}: SectionHeadingProps) {
  return (
    // `data-ff-heading` lets the premium decoration add its aqua rule under the
    // title (see `[data-decoration="on"]` in globals.css).
    <div data-ff-heading="" className={cn("mx-auto max-w-2xl text-center", className)}>
      {eyebrow ? (
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-teal">
          {eyebrow}
        </p>
      ) : null}

      <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-navy sm:text-4xl">
        {title}
      </h2>

      {subtitle ? (
        <p className="mt-4 text-base leading-relaxed text-navy/70 sm:text-lg">
          {subtitle}
        </p>
      ) : null}
    </div>
  );
}
