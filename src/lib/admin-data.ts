/**
 * Mock admin data.
 *
 * ⚠️ Everything here is dummy data for the design preview. It will be replaced
 * by real rows from Supabase (enquiries, pricing, services tables) once the
 * database is connected — the shapes are intended to match those tables, so
 * the UI components will not need rewriting.
 */

export type EnquiryType = "contact" | "commercial";
export type EnquiryStatus = "new" | "in-progress" | "quoted" | "closed";

export interface AdminEnquiry {
  /** Human-friendly reference, e.g. ENQ-1042. */
  id: string;
  name: string;
  email: string;
  phone: string;
  /** Only present for commercial enquiries. */
  business?: string;
  type: EnquiryType;
  subject: string;
  message: string;
  /** Preformatted for display so pages stay static (no `new Date()`). */
  date: string;
  status: EnquiryStatus;
}

export const statusMeta: Record<
  EnquiryStatus,
  { label: string; className: string }
> = {
  new: { label: "New", className: "bg-teal/10 text-teal-dark" },
  "in-progress": {
    label: "In progress",
    className: "bg-amber-100 text-amber-700",
  },
  quoted: { label: "Quoted", className: "bg-sage/15 text-sage-dark" },
  closed: { label: "Closed", className: "bg-navy/5 text-navy/55" },
};

export const typeMeta: Record<
  EnquiryType,
  { label: string; className: string }
> = {
  contact: { label: "Contact", className: "bg-navy/5 text-navy/70" },
  commercial: { label: "Commercial", className: "bg-teal/10 text-teal-dark" },
};

/** Headline numbers for the dashboard stat cards. */
export const adminStats = {
  totalEnquiries: 24,
  pendingQuotes: 5,
  activeServices: 4,
  totalUsers: 120,
} as const;

export const mockEnquiries: AdminEnquiry[] = [
  {
    id: "ENQ-1042",
    name: "Hannah Whitfield",
    email: "hannah@thepotterysuite.co.uk",
    phone: "01782 445 210",
    business: "The Pottery Suite",
    type: "commercial",
    subject: "Weekly linen service for 6 rooms",
    message:
      "We run a six-room guest house near Hanley and would like weekly bed linen and towel laundering. Could you confirm whether collection on Monday mornings is possible and what the weekly cost would be?",
    date: "3 Dec 2026",
    status: "new",
  },
  {
    id: "ENQ-1041",
    name: "Daniel Okafor",
    email: "daniel.okafor@gmail.com",
    phone: "07700 900 312",
    type: "contact",
    subject: "Duvet cleaning question",
    message:
      "Do you have a drum big enough for a king-size duvet and how long does the full wash and dry cycle take? I would like to come in on Saturday morning.",
    date: "2 Dec 2026",
    status: "new",
  },
  {
    id: "ENQ-1040",
    name: "Priya Raval",
    email: "priya@spa-sanctuary.co.uk",
    phone: "01782 771 094",
    business: "Spa Sanctuary",
    type: "commercial",
    subject: "Towels & robes collection",
    message:
      "We are a day spa in Newcastle-under-Lyme going through roughly 60 towels and 15 robes a week. Looking for a collection and delivery quote, ideally twice weekly.",
    date: "2 Dec 2026",
    status: "in-progress",
  },
  {
    id: "ENQ-1039",
    name: "Tom Bradshaw",
    email: "tom@bradshawbakes.co.uk",
    phone: "07811 220 118",
    business: "Bradshaw Bakes",
    type: "commercial",
    subject: "Aprons and tea towels — 40 kg/week",
    message:
      "Small bakery team of five. We need aprons, tea towels and cloths washed weekly — around 40 kg. Is there a regular contract price for that volume?",
    date: "1 Dec 2026",
    status: "quoted",
  },
  {
    id: "ENQ-1038",
    name: "Aisha Mahmood",
    email: "aisha.mahmood@outlook.com",
    phone: "07444 118 902",
    type: "contact",
    subject: "Opening times this weekend",
    message:
      "Are you open on Sunday and do you sell detergent on site? I only have a couple of large loads to do.",
    date: "30 Nov 2026",
    status: "closed",
  },
  {
    id: "ENQ-1037",
    name: "Marcus Lee",
    email: "marcus@northwoodlets.co.uk",
    phone: "01782 330 555",
    business: "Northwood Lettings",
    type: "commercial",
    subject: "Airbnb changeover laundry — 4 flats",
    message:
      "We manage four short-let flats in Stoke and need same-day changeover laundry for bedding and towels. Can you handle early-morning drop-offs?",
    date: "29 Nov 2026",
    status: "in-progress",
  },
  {
    id: "ENQ-1036",
    name: "Ellie Prescott",
    email: "ellie.prescott@gmail.com",
    phone: "07999 440 127",
    type: "contact",
    subject: "Large load machine availability",
    message:
      "How many large-load machines do you have and is there usually a wait on weekday evenings? Moving house next week so I have a few big loads.",
    date: "28 Nov 2026",
    status: "closed",
  },
  {
    id: "ENQ-1035",
    name: "Grant Forshaw",
    email: "grant@ironworksgym.co.uk",
    phone: "01782 902 640",
    business: "Ironworks Gym",
    type: "commercial",
    subject: "Gym towel service quote",
    message:
      "We go through around 120 gym towels a week. Looking for a collection service and a fixed monthly price, ideally with a trial month first.",
    date: "27 Nov 2026",
    status: "quoted",
  },
];

/** Latest four enquiries shown on the dashboard table. */
export const recentEnquiries = mockEnquiries.slice(0, 4);

export interface MockPricingRow {
  id: string;
  service: string;
  capacity: string;
  price: string;
  note: string;
}

export const mockPricingRows: MockPricingRow[] = [
  {
    id: "PRC-01",
    service: "Self-Service Wash",
    capacity: "8 kg",
    price: "£TBC",
    note: "Awaiting confirmed price",
  },
  {
    id: "PRC-02",
    service: "Self-Service Wash",
    capacity: "12 kg",
    price: "£TBC",
    note: "Awaiting confirmed price",
  },
  {
    id: "PRC-03",
    service: "Large-Load Wash",
    capacity: "18 kg",
    price: "£TBC",
    note: "Awaiting confirmed price",
  },
  {
    id: "PRC-04",
    service: "Self-Service Drying",
    capacity: "10 kg",
    price: "£TBC",
    note: "Awaiting confirmed price",
  },
  {
    id: "PRC-05",
    service: "Self-Service Drying",
    capacity: "15 kg",
    price: "£TBC",
    note: "Awaiting confirmed price",
  },
  {
    id: "PRC-06",
    service: "Duvet & Bedding",
    capacity: "Single / Double",
    price: "£TBC",
    note: "Awaiting confirmed price",
  },
];

export interface MockService {
  id: string;
  name: string;
  summary: string;
  status: "published" | "draft";
}

export const mockServices: MockService[] = [
  {
    id: "SRV-01",
    name: "Self-Service Washing",
    summary:
      "Modern machines with clear instructions — no appointment needed.",
    status: "published",
  },
  {
    id: "SRV-02",
    name: "Self-Service Drying",
    summary: "High-capacity dryers that finish a full load quickly.",
    status: "published",
  },
  {
    id: "SRV-03",
    name: "Large-Load Washing",
    summary: "Big drums for bedding, duvets and family-sized loads.",
    status: "published",
  },
  {
    id: "SRV-04",
    name: "Duvet & Bedding",
    summary: "Single and double duvets cleaned in oversized machines.",
    status: "published",
  },
];
