import { Car, Clock, MapPin, Navigation, Phone } from "lucide-react";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Card } from "@/components/ui/Card";
import { parseOpeningHours, toPhoneHref } from "@/lib/data";
import { getSiteSettings } from "@/lib/queries";
import { site } from "@/lib/site";

const primaryCta =
  "inline-flex h-12 items-center justify-center gap-2 rounded-full bg-teal px-7 " +
  "text-base font-semibold tracking-wide text-white shadow-lg shadow-teal/30 " +
  "transition-all duration-200 ease-out will-change-transform active:scale-[0.98] " +
  "hover:-translate-y-0.5 hover:bg-teal-dark hover:shadow-xl hover:shadow-teal/40 " +
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal " +
  "focus-visible:ring-offset-2 focus-visible:ring-offset-bg";

const secondaryCta =
  "inline-flex h-12 items-center justify-center gap-2 rounded-full border border-navy/10 " +
  "bg-white px-7 text-base font-semibold text-navy shadow-sm " +
  "transition-all duration-200 ease-out active:scale-[0.98] " +
  "hover:-translate-y-0.5 hover:border-[#25D366]/40 hover:shadow-md " +
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#25D366] " +
  "focus-visible:ring-offset-2 focus-visible:ring-offset-bg";

/** Inline WhatsApp glyph (lucide has no brand icon for it). */
function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      focusable="false"
      aria-hidden="true"
      className={className}
    >
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
    </svg>
  );
}

/**
 * Section 9 - Visit Us.
 * Two columns: shop details (address, hours, phone, parking) and a map
 * placeholder, followed by Get Directions / WhatsApp buttons.
 *
 * Every business detail comes from the `site_settings` table; the WhatsApp link
 * stays in `src/lib/site.ts` because it is not stored in the database.
 */
export async function VisitUs() {
  const settings = await getSiteSettings();

  const address = settings.address?.trim() || site.address.lines.join(", ");
  const phone = settings.phone?.trim() || site.phone.display;
  const parking = settings.parking?.trim() || site.parking;
  const directionsUrl = settings.directions_url?.trim() || site.directionsUrl;
  const openingHours = parseOpeningHours(settings.opening_hours);

  return (
    <section id="visit-us" data-ff-band="visit" className="bg-bg">
      <div className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 lg:py-24">
        <SectionHeading
          eyebrow="Find Us"
          title="Visit Us Today"
          subtitle="Pop in and say hello — we're easy to find and open seven days a week."
        />

        <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-2 lg:items-stretch">
          {/* Left: shop details */}
          <div className="flex flex-col gap-4">
            <Card className="flex gap-4">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal/10 text-teal">
                <MapPin className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wide text-navy/50">
                  Address
                </h3>
                <address className="mt-1 text-sm not-italic leading-relaxed text-navy">
                  <span className="block whitespace-pre-line">{address}</span>
                </address>
              </div>
            </Card>
            <Card className="flex gap-4">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal/10 text-teal">
                <Clock className="h-5 w-5" aria-hidden="true" />
              </span>
              <div className="w-full">
                <h3 className="text-xs font-semibold uppercase tracking-wide text-navy/50">
                  Opening Hours
                </h3>
                <ul className="mt-2 space-y-1.5 text-sm">
                  {openingHours.map(({ day, time }) => (
                    <li
                      key={day}
                      className="flex items-center justify-between gap-4"
                    >
                      <span className="text-navy/70">{day}</span>
                      <span className="font-medium text-navy">{time}</span>
                    </li>
                  ))}
                </ul>
                <p className="mt-2 text-xs text-navy/50">Open 7 days a week.</p>
              </div>
            </Card>

            <Card className="flex gap-4">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal/10 text-teal">
                <Phone className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wide text-navy/50">
                  Phone
                </h3>
                <a
                  href={toPhoneHref(phone)}
                  className="mt-1 inline-block text-sm font-medium text-navy transition-colors hover:text-teal"
                >
                  {phone}
                </a>
              </div>
            </Card>

            <Card className="flex gap-4">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal/10 text-teal">
                <Car className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wide text-navy/50">
                  Parking
                </h3>
                <p className="mt-1 text-sm leading-relaxed text-navy">
                  {parking}
                </p>
              </div>
            </Card>
          </div>

          {/* Right: map placeholder */}
          <div className="relative flex h-full min-h-[22rem] flex-col items-center justify-center overflow-hidden rounded-2xl border border-navy/10 bg-gradient-to-br from-teal/5 via-white to-sage/10 p-6 text-center">
            {/* TODO: replace this placeholder with the real Google Maps embed. */}
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-teal shadow-sm">
              <MapPin className="h-7 w-7" aria-hidden="true" />
            </span>
            <p className="mt-4 text-base font-semibold text-navy">
              Google Map Integration
            </p>
            <p className="mt-1 max-w-xs text-sm text-navy/60">
              An interactive map will appear here once the embed is connected.
            </p>
          </div>
        </div>

        {/* Actions */}
        <div className="mt-10 flex flex-col justify-center gap-3 sm:flex-row sm:items-center">
          <a
            href={directionsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={primaryCta}
          >
            <Navigation className="h-4 w-4" aria-hidden="true" />
            Get Directions
          </a>

          <a
            href={site.whatsapp.href}
            target="_blank"
            rel="noopener noreferrer"
            className={secondaryCta}
          >
            <WhatsAppIcon className="h-5 w-5 text-[#25D366]" />
            Message on WhatsApp
          </a>
        </div>
      </div>
    </section>
  );
}
