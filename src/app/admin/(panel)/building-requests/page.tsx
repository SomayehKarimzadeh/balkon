import type { Metadata } from "next";
import { requireAdminProfile } from "@/admin/server/profile";
import { BuildingRequestsScreen } from "@/admin/building-requests/requests-screen";
export const metadata: Metadata = { title: "درخواست‌های ثبت ساختمان" };
export default async function BuildingRequestsPage() {
  await requireAdminProfile();
  return <BuildingRequestsScreen />;
}
