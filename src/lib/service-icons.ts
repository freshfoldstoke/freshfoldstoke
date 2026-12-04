import {
  Bed,
  Droplets,
  Layers,
  Shirt,
  Sparkles,
  Wind,
  WashingMachine,
  type LucideIcon,
} from "lucide-react";

/**
 * Map a `services.icon_name` value (lucide icon name, lowercase) to the icon
 * component. Unknown or empty names fall back to a sparkle so a typo in the
 * database can never break a page.
 */
const serviceIcons: Record<string, LucideIcon> = {
  bed: Bed,
  droplets: Droplets,
  layers: Layers,
  shirt: Shirt,
  sparkles: Sparkles,
  wind: Wind,
  "washing-machine": WashingMachine,
};

export function resolveServiceIcon(name: string | null | undefined): LucideIcon {
  if (!name) return Sparkles;

  return serviceIcons[name.trim().toLowerCase()] ?? Sparkles;
}

/**
 * The `pricing` table has no icon column, so a price-list row borrows an icon
 * based on its service name (dryers get the wind, bedding gets the bed, ...).
 */
export function resolvePricingIcon(
  serviceName: string | null | undefined,
): LucideIcon {
  const name = (serviceName ?? "").toLowerCase();

  if (name.includes("duvet") || name.includes("bed")) return Bed;
  if (name.includes("large")) return Layers;
  if (name.includes("dry")) return Wind;
  if (name.includes("wash")) return WashingMachine;

  return Sparkles;
}
