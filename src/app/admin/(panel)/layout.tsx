import { requireAdminProfile } from "@/admin/server/profile";
import { AdminShell } from "@/admin/shell/admin-shell";
export default async function AdminPanelLayout({ children }: { children: React.ReactNode }) {
  const profile = await requireAdminProfile();
  return <AdminShell displayName={profile.displayName}>{children}</AdminShell>;
}
