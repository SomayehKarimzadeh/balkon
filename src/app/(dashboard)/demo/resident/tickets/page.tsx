import type { Metadata } from "next";
import { TicketsScreen } from "@/features/dashboard/requests/tickets-screen";
export const metadata: Metadata = { title: "درخواست‌ها · ساکن" };
export default function Page() {
  return <TicketsScreen role="resident" />;
}
