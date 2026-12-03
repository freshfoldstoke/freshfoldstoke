import type { Metadata } from "next";
import type { ReactNode } from "react";
import { AdminShell } from "@/components/admin/AdminShell";

/**
 * Admin layout — deliberately separate from the `(website)` group so the
 * public Navbar/Footer never appear here.
 *
 * NOTE: this area is currently open (no login) so the design can be reviewed.
 * Supabase Auth will protect it in a later phase.
 */
export const metadata: Metadata = {
  title: "Admin | Fresh Fold Stoke",
  description: "Private admin panel for Fresh Fold Stoke.",
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: { children: ReactNode }) {
  return <AdminShell>{children}</AdminShell>;
}
