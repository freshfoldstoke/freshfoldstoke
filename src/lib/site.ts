/**
 * Central business / location details for the Fresh Fold Stoke website.
 *
 * Every section that imports this file updates itself, and these values are the
 * **fallback only**: `site_settings` in Supabase (Admin → Settings) wins
 * whenever a row exists — see `getSiteSettings()` in `src/lib/queries.ts`.
 */
export const site = {
  name: "Fresh Fold",

  address: {
    lines: [
      "Fresh Fold Laundrette",
      "27 Ford Green Road",
      "Stoke on Trent",
      "ST6 1NT",
    ],
    /** One-line version used by the top bar and the footer. */
    oneLine: "27 Ford Green Road, Stoke on Trent, ST6 1NT",
  },

  phone: {
    display: "07541 907685",
    href: "tel:+447541907685",
  },

  whatsapp: {
    /** UK mobile in international format — `wa.me` needs it without "+"/spaces. */
    display: "+44 7541 907685",
    number: "447541907685",
    href: "https://wa.me/447541907685",
  },

  hours: [
    { day: "Monday", time: "7:00am – 8:00pm" },
    { day: "Tuesday", time: "7:00am – 8:00pm" },
    { day: "Wednesday", time: "7:00am – 8:00pm" },
    { day: "Thursday", time: "7:00am – 8:00pm" },
    { day: "Friday", time: "7:00am – 8:00pm" },
    { day: "Saturday", time: "7:00am – 7:00pm" },
    { day: "Sunday", time: "9:00am – 5:00pm" },
  ], // TODO: confirm opening hours with the client

  // TODO: replace with the parking information from the client brief.
  parking: "Free customer parking is available on site.",

  directionsUrl: "https://goo.gl/maps/hUUrjSD6GTsS5b2f8",

  /**
   * Social profiles shown in the top bar. Empty string = the icon still
   * renders but links to "#" — the placeholder until Admin → Settings is
   * filled in (keys: social_facebook, social_instagram, social_twitter,
   * social_youtube).
   */
  socials: {
    facebook: "",
    instagram: "",
    twitter: "",
    youtube: "",
  },
} as const;
