import type { Metadata } from "next";
import { MoreScreen } from "@/features/dashboard/more/more-screen";
export const metadata: Metadata = { title: "حساب کاربری · ساکن" };
export default function Page() {
  return <MoreScreen role="resident" />;
}
