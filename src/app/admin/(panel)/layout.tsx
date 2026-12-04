import type { ReactNode } from "react";
import { AdminShell } from "@/components/admin/AdminShell";

/**
 * Shell for every signed-in admin screen: fixed navy sidebar on desktop,
 * slide-over drawer on mobile and the sticky top bar.
 *
 * `/admin/login` sits outside this group (see `src/app/admin/layout.tsx`), so
 * the sign-in screen renders without the sidebar.
 */
export default function AdminPanelLayout({
  children,
}: {
  children: ReactNode;
}) {
  return <AdminShell>{children}</AdminShell>;
}

