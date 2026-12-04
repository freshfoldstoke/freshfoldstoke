import { z } from "zod";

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
 * Public order form (`/order`).
 *
 * The visitor only sends the *names* of the items they ticked — the API prices
 * the order from `src/lib/order-items.ts`, so a tampered total is impossible.
 */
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
  items: z.array(z.string().trim().min(1)).min(1, "Please select at least one item"),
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

/** One editable row of Admin → Settings → "Order items". */
export const orderCatalogueItemSchema = z.object({
  name: requiredText("Give the item a name").max(
    60,
    "Keep the item name under 60 characters",
  ),
  /** Integer pence, exactly like every other price in the database. */
  pricePence: z
    .number()
    .int("Enter the price in pence")
    .min(0, "A price cannot be negative")
    .max(100000, "That price looks too high"),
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
