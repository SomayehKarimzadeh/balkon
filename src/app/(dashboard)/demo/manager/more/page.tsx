import type { Metadata } from "next";
import { MoreScreen } from "@/features/dashboard/more-screen";
export const metadata: Metadata = { title: "حساب کاربری · مدیر" };
export default function Page() {
  return <MoreScreen role="manager" />;
}
