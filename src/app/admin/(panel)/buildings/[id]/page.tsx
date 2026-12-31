import type { Metadata } from "next";
import { requireAdminProfile } from "@/admin/server/profile";
import { BuildingDetailScreen } from "@/admin/buildings/detail-screen";
export const metadata: Metadata = { title: "مدیریت ساختمان و اشتراک" };
export default async function BuildingPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdminProfile();
  return <BuildingDetailScreen id={(await params).id} />;
}
