import type { ReactElement } from "react";
import { MapPin, Phone } from "lucide-react";
import {
  FacebookIcon,
  InstagramIcon,
  TwitterIcon,
  YoutubeIcon,
} from "@/components/brand/social-icons";
import { toPhoneHref } from "@/lib/data";
import { containerRail } from "@/lib/layout";
import type { SiteSettings } from "@/lib/queries";
import { site } from "@/lib/site";

/** Fallback to "#" keeps the icons visible until Admin → Settings fills them. */
const PLACEHOLDER_HREF = "#";

interface SocialLink {
  label: string;
  href: string;
  Icon: (props: { className?: string }) => ReactElement;
}

/**
 * Thin utility bar above the navbar: shop address, phone number and the social
 * profile icons.
 *
 * Every value comes from the `site_settings` table (Admin → Settings) and falls
 * back to `src/lib/site.ts`:
 *
 *   top_bar_address / address   — left hand side
 *   top_bar_phone / phone       — right hand side
 *   social_facebook / social_instagram / social_twitter / social_youtube
 *
 * Missing social links stay as "#" on purpose, so the row keeps its shape while
 * the client has not sent the real profiles over yet.
 */
export function TopBar({ settings }: { settings: SiteSettings }) {
  const address =
    settings.top_bar_address?.trim() ||
    settings.address?.trim() ||
    site.address.oneLine;
  const phone = settings.top_bar_phone?.trim() || settings.phone?.trim() || site.phone.display;
  const directionsUrl = settings.directions_url?.trim() || site.directionsUrl;

  const socials: SocialLink[] = [
    {
      label: "Facebook",
      href: settings.social_facebook?.trim() || site.socials.facebook || PLACEHOLDER_HREF,
      Icon: FacebookIcon,
    },
    {
      label: "Instagram",
      href: settings.social_instagram?.trim() || site.socials.instagram || PLACEHOLDER_HREF,
      Icon: InstagramIcon,
    },
    {
      label: "Twitter",
      href: settings.social_twitter?.trim() || site.socials.twitter || PLACEHOLDER_HREF,
      Icon: TwitterIcon,
    },
    {
      label: "YouTube",
      href: settings.social_youtube?.trim() || site.socials.youtube || PLACEHOLDER_HREF,
      Icon: YoutubeIcon,
    },
  ];

  return (
    <div className="bg-navy text-white/70">
      <div
        className={`${containerRail} flex h-10 items-center justify-between gap-4 text-xs`}
      >
        {/* Address — the first thing to go on very small screens. */}
        <a
          href={directionsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="hidden min-w-0 items-center gap-1.5 transition-colors hover:text-white sm:flex"
          title="Open in Google Maps"
        >
          <MapPin className="h-3.5 w-3.5 shrink-0 text-teal" aria-hidden="true" />
          <span className="truncate">{address}</span>
        </a>

        <div className="flex w-full items-center justify-between gap-4 sm:w-auto sm:justify-end">
          <a
            href={toPhoneHref(phone)}
            className="inline-flex items-center gap-1.5 font-medium transition-colors hover:text-white"
          >
            <Phone className="h-3.5 w-3.5 shrink-0 text-teal" aria-hidden="true" />
            {phone}
          </a>

          <span
            className="hidden h-4 w-px bg-white/15 sm:block"
            aria-hidden="true"
          />

          <ul className="flex items-center gap-3">
            {socials.map(({ label, href, Icon }) => {
              const isPlaceholder = href === PLACEHOLDER_HREF;

              return (
                <li key={label}>
                  <a
                    href={href}
                    aria-label={`Fresh Fold on ${label}`}
                    title={isPlaceholder ? `${label} — coming soon` : `Fresh Fold on ${label}`}
                    {...(isPlaceholder
                      ? {}
                      : { target: "_blank", rel: "noopener noreferrer" })}
                    className="inline-flex h-6 w-6 items-center justify-center rounded-full text-white/60 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal focus-visible:ring-offset-2 focus-visible:ring-offset-navy"
                  >
                    <Icon className="h-3.5 w-3.5" />
                  </a>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </div>
  );
}
