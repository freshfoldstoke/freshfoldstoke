import { z } from "zod";
import { siteDecorationIds } from "@/lib/decoration";
import { MAX_ITEM_QUANTITY } from "@/lib/order-items";
import { siteThemeIds } from "@/lib/themes";

/**
 * Shared validation schemas.
 *
 * Used by both the client forms (react-hook-form + zodResolver) and the
 * `/api/send-enquiry` route handler, so the rules can never drift apart.
 */

const requiredText = (message: string) => z.string().trim().min(1, message);

const optionalText = () => z.string().trim().optional();

const emailField = z
  .string()
  .trim()
  .min(1, "Please enter your email address")
  .email("Please enter a valid email address");

/** Contact page form. */
export const contactSchema = z.object({
  type: z.literal("contact"),
  name: requiredText("Please enter your name"),
  email: emailField,
  phone: optionalText(),
  message: z
    .string()
    .trim()
    .min(10, "Please tell us a little more (at least 10 characters)"),
});

/** Commercial quote request form. */
export const commercialSchema = z.object({
  type: z.literal("commercial"),
  fullName: requiredText("Please enter your full name"),
  businessName: requiredText("Please enter your business name"),
  telephone: requiredText("Please enter a telephone number"),
  email: emailField,
  postcode: requiredText("Please enter your business postcode"),
  businessType: requiredText("Please select your type of business"),
  weeklyVolume: optionalText(),
  collectionRequirements: optionalText(),
  additionalInformation: optionalText(),
});

/**
 * One ticked item on the order form: which item and how many.
 *
 * The visitor never sends a price — the API looks the item up in the catalogue
 * and prices it for the chosen client type, so a tampered total is impossible.
 */
export const orderLineSchema = z.object({
  name: z.string().trim().min(1, "Choose an item from the list"),
  quantity: z
    .number("Enter how many you need")
    .int("Enter a whole number of items")
    .min(1, "Quantity must be at least 1")
    .max(MAX_ITEM_QUANTITY, `Maximum ${MAX_ITEM_QUANTITY} of each item`),
});

/** Public order form (`/order`). */
export const orderSchema = z.object({
  type: z.literal("order"),
  name: requiredText("Please enter your name"),
  phone: requiredText("Please enter your phone number"),
  email: z
    .union([
      z.literal(""),
      z.string().trim().email("Please enter a valid email address"),
    ])
    .optional(),
  address: requiredText("Please enter your collection address"),
  locationUrl: optionalText(),
  clientType: z.enum(["general", "commercial"]),
  items: z
    .array(orderLineSchema)
    .min(1, "Please select at least one item"),
});

/** Discriminated by `type` so the API route can handle every form. */
export const enquirySchema = z.discriminatedUnion("type", [
  contactSchema,
  commercialSchema,
  orderSchema,
]);

export type ContactFormValues = z.infer<typeof contactSchema>;
export type CommercialFormValues = z.infer<typeof commercialSchema>;
export type OrderFormValues = z.infer<typeof orderSchema>;
export type EnquiryPayload = z.infer<typeof enquirySchema>;

// -----------------------------------------------------------------------------
//  Admin panel
// -----------------------------------------------------------------------------

/**
 * One of the four order-stage buttons in Admin → Orders.
 *
 * The stages are mapped onto `enquiries.status` in `src/lib/order-status.ts`,
 * so nothing outside that list can ever be written to the column.
 */
export const orderStatusUpdateSchema = z.object({
  id: z.uuid("Unknown order"),
  status: z.enum([
    "message-received",
    "order-approved",
    "order-received",
    "order-dispatched",
  ]),
});

/** Integer pence, exactly like every other price in the database. */
const penceField = (label: string) =>
  z
    .number(`Enter the ${label} price in pence`)
    .int(`Enter the ${label} price in whole pence`)
    .min(0, "A price cannot be negative")
    .max(100000, "That price looks too high");

/** One editable row of Admin → Settings → "Order Items & Pricing". */
export const orderCatalogueItemSchema = z.object({
  name: requiredText("Give the item a name").max(
    60,
    "Keep the item name under 60 characters",
  ),
  priceGeneralPence: penceField("general"),
  priceCommercialPence: penceField("commercial"),
  /** Unticked = hidden from `/order`, still editable here. */
  isActive: z.boolean(),
});

/** The whole catalogue: at least one item, and every name unique. */
export const orderCatalogueSchema = z
  .array(orderCatalogueItemSchema)
  .min(1, "Add at least one item")
  .max(40, "That is a lot of items — please keep it under 40")
  .refine(
    (items) =>
      new Set(items.map((item) => item.name.toLowerCase())).size === items.length,
    { message: "Every item needs a different name" },
  );

export type OrderCatalogueInput = z.infer<typeof orderCatalogueSchema>;

/**
 * Admin → Settings → "Website Appearance".
 *
 * Only the ids shipped in `src/lib/themes.ts` can be written, so a bad payload
 * can never leave `<html data-theme>` pointing at a palette that does not exist
 * (the root layout would silently fall back to Classic, hiding the mistake).
 */
export const siteThemeUpdateSchema = z.object({
  theme: z.enum(siteThemeIds),
});

export type SiteThemeUpdateInput = z.infer<typeof siteThemeUpdateSchema>;

/**
 * Admin → Web Decoration.
 *
 * Only the ids shipped in `src/lib/decoration.ts` can be written, so a bad
 * payload can never leave the website pointing at a look that does not exist
 * (the layout would silently fall back to White, hiding the mistake).
 */
export const siteDecorationUpdateSchema = z.object({
  decoration: z.enum(siteDecorationIds),
});

export type SiteDecorationUpdateInput = z.infer<
  typeof siteDecorationUpdateSchema
>;

