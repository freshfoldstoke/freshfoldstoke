import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import { BrandMark } from "@/components/brand/BrandMark";
import { toPhoneHref } from "@/lib/data";
import type { SiteSettings } from "@/lib/queries";

/**
 * Website footer. Business details come from the `site_settings` table (via the
 * website layout) so the client can update them in Admin → Settings.
 */
export function Footer({ settings }: { settings: SiteSettings }) {
  const phone = settings.phone?.trim();
  const email = settings.email?.trim();
  const address = settings.address?.trim();

  return (
    <footer data-ff-band="footer" className="border-t border-white/10 bg-navy text-white/80">
      <div className="mx-auto grid w-full max-w-6xl gap-8 px-4 py-12 sm:grid-cols-2 sm:px-6 lg:grid-cols-4">
        <div>
          <Link
            href="/"
            aria-label="Fresh Fold Stoke — home"
            className="inline-block rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal focus-visible:ring-offset-2 focus-visible:ring-offset-navy"
          >
            <BrandMark
              tone="dark"
              size="md"
              variant="lockup"
              className="h-24"
            />
          </Link>
          <p className="mt-4 max-w-xs text-sm text-white/60">
            Premium laundry &amp; fold, collected and delivered across Stoke.
          </p>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-white">Explore</h3>
          <ul className="mt-3 space-y-2 text-sm text-white/60">
            <li>
              <Link href="/services" className="hover:text-teal">
                Services
              </Link>
            </li>
            <li>
              <Link href="/pricing" className="hover:text-teal">
                Pricing
              </Link>
            </li>
            <li>
              <Link href="/how-it-works" className="hover:text-teal">
                How It Works
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-white">Company</h3>
          <ul className="mt-3 space-y-2 text-sm text-white/60">
            <li>
              <Link href="/about" className="hover:text-teal">
                About Us
              </Link>
            </li>
            <li>
              <Link href="/commercial" className="hover:text-teal">
                Commercial
              </Link>
            </li>
            <li>
              <Link href="/faqs" className="hover:text-teal">
                FAQs
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-white">Contact</h3>
          <ul className="mt-3 space-y-2 text-sm text-white/60">
            <li>
              <Link href="/contact" className="hover:text-teal">
                Get in touch
              </Link>
            </li>

            {phone ? (
              <li>
                <a
                  href={toPhoneHref(phone)}
                  className="inline-flex items-center gap-2 hover:text-teal"
                >
                  <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                  {phone}
                </a>
              </li>
            ) : null}

            {email ? (
              <li>
                <a
                  href={`mailto:${email}`}
                  className="inline-flex items-center gap-2 break-all hover:text-teal"
                >
                  <Mail className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  {email}
                </a>
              </li>
            ) : null}

            {address ? (
              <li className="flex items-start gap-2">
                <MapPin
                  className="mt-0.5 h-3.5 w-3.5 shrink-0"
                  aria-hidden="true"
                />
                <span>{address}</span>
              </li>
            ) : null}
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10 py-4 text-center text-xs text-white/50">
        © {settings.business_name || "Fresh Fold Stoke"}. All rights reserved.
      </div>
    </footer>
  );
}
