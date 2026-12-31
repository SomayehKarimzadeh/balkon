import type { Metadata } from "next";
import { requireAdminProfile } from "@/admin/server/profile";
import { AdminHome } from "@/admin/dashboard/admin-home";
export const metadata: Metadata = { title: "پیشخوان ادمین" };
export default async function AdminHomePage() {
  return <AdminHome profile={await requireAdminProfile()} />;
}
