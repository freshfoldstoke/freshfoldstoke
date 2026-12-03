/**
 * Central business / location details for the Fresh Fold Stoke website.
 *
 * ⚠️ Values marked TODO are placeholders. Replace them with the final details
 * from the client brief — every section that imports this file updates itself.
 */
export const site = {
  name: "Fresh Fold",

  address: {
    lines: [
      "Fresh Fold Laundrette",
      "123 High Street", // TODO: replace with the real street address
      "Stoke-on-Trent",
      "ST1 1AA", // TODO: replace with the real postcode
    ],
  },

  phone: {
    display: "01782 000000", // TODO: replace with the real phone number
    href: "tel:+441782000000",
  },

  whatsapp: {
    // TODO: replace with the shop's WhatsApp number (international format, no "+").
    href: "https://wa.me/447000000000",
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

  directionsUrl:
    "https://www.google.com/maps/search/?api=1&query=FreshFold+Laundry+Stoke-on-Trent",
} as const;
