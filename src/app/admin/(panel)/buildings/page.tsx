import type { Metadata } from "next";
import { requireAdminProfile } from "@/admin/server/profile";
import { BuildingsScreen } from "@/admin/buildings/buildings-screen";
export const metadata: Metadata = { title: "ساختمان‌ها" };
export default async function BuildingsPage() {
  await requireAdminProfile();
  return <BuildingsScreen />;
}
