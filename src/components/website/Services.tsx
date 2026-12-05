import { SectionHeading } from "@/components/ui/SectionHeading";
import { getServices } from "@/lib/queries";
import { resolveServiceIcon } from "@/lib/service-icons";

/**
 * Section 3 - Our Services.
 *
 * Cards come from the `services` table (Admin → Services) in `sort_order`.
 * `getServices()` is cached and falls back to the sample rows in
 * `src/lib/data.ts`, so the section always has something to render.
 */
export async function Services() {
  const services = await getServices();

  if (services.length === 0) return null;

  return (
    <section data-ff-band="services" className="bg-bg">
      <div className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 lg:py-24">
        <SectionHeading
          eyebrow="Our Services"
          title="Everything your laundry needs"
          subtitle="From everyday washes to bulky duvets, our modern machines and friendly team make laundry effortless."
        />

        <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {services.map((service) => {
            const Icon = resolveServiceIcon(service.icon_name);

            return (
              <article
                key={service.id}
                className="group flex flex-col rounded-2xl border border-navy/5 bg-white p-6 shadow-sm transition-all duration-200 ease-out hover:-translate-y-1 hover:shadow-xl hover:shadow-navy/10"
              >
                <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-teal/10 text-teal transition-colors duration-200 group-hover:bg-teal group-hover:text-white">
                  <Icon className="h-6 w-6" aria-hidden="true" />
                </span>

                <h3 className="mt-5 text-lg font-bold text-navy">
                  {service.title}
                </h3>

                <p className="mt-2 text-sm leading-relaxed text-navy/70">
                  {service.description}
                </p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
