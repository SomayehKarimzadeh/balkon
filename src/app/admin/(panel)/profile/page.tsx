import type { Metadata } from "next";
import { requireAdminProfile } from "@/admin/server/profile";
import { AdminProfileScreen } from "@/admin/profile/profile-screen";
export const metadata: Metadata = { title: "پروفایل ادمین" };
export default async function AdminProfilePage() {
  return <AdminProfileScreen profile={await requireAdminProfile()} />;
}
