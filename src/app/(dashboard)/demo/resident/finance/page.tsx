import type { Metadata } from "next";
import { FinanceScreen } from "@/features/dashboard/finance/finance-screen";
export const metadata: Metadata = { title: "امور مالی · ساکن" };
export default function Page() {
  return <FinanceScreen role="resident" />;
}
