import type { Metadata } from "next";
import { BuildingScreen } from "@/features/dashboard/building/building-screen";
export const metadata: Metadata = { title: "ساختمان · مدیر" };
export default function Page() {
  return <BuildingScreen role="manager" />;
}
