import type { Metadata } from "next";
import { ManagerHome } from "@/features/dashboard/home/manager-home";

export const metadata: Metadata = {
  title: "پنل نمایشی مدیر ساختمان",
  description:
    "پیش‌نمایش پنل مدیر ساختمان؛ خلاصه شارژ، وضعیت واحدها، مطالبات و درخواست‌ها با اطلاعات نمونه.",
};

export default function ManagerPage() {
  return <ManagerHome />;
}
