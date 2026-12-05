import {
  ClipboardList,
  Inbox,
  LayoutDashboard,
  Paintbrush,
  Settings,
  Sparkles,
  Tags,
  Wallet,
  type LucideIcon,
} from "lucide-react";

export interface AdminNavItem {
  href: string;
  label: string;
  icon: LucideIcon;
}

/** Sidebar links for the admin panel (order = display order). */
export const adminNavItems: AdminNavItem[] = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/enquiries", label: "Enquiries", icon: Inbox },
  { href: "/admin/orders", label: "Orders", icon: ClipboardList },
  { href: "/admin/revenue", label: "Revenue", icon: Wallet },
  { href: "/admin/pricing", label: "Pricing", icon: Tags },
  { href: "/admin/services", label: "Services", icon: Sparkles },
  { href: "/admin/decoration", label: "Web Decoration", icon: Paintbrush },
  { href: "/admin/settings", label: "Settings", icon: Settings },
];

/** `/admin` should only match exactly, the rest match their sub-routes too. */
export function isNavItemActive(pathname: string, href: string): boolean {
  return href === "/admin" ? pathname === "/admin" : pathname.startsWith(href);
}
