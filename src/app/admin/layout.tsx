import type { Metadata } from "next";
import type { ReactNode } from "react";

/**
 * Root of the admin area.
 *
 * Everything under `/admin` is private, so it is excluded from search engines
 * here. The sidebar shell lives in the `(panel)` route group so that
 * `/admin/login` can render on its own — route groups do not change the URL.
 */
export const metadata: Metadata = {
  title: "Admin | Fresh Fold Stoke",
  description: "Private admin panel for Fresh Fold Stoke.",
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
