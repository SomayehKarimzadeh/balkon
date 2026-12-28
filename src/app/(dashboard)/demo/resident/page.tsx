import type { Metadata } from "next";
import { ResidentHome } from "@/features/dashboard/home/resident-home";

export const metadata: Metadata = {
  title: "پنل نمایشی ساکن",
  description:
    "پیش‌نمایش پنل مالک و مستأجر؛ اطلاعات واحد و اطلاعیه‌های ساختمان با داده‌های ساختگی.",
};

export default function ResidentPage() {
  return <ResidentHome />;
}
