import type { Metadata } from "next";
export const metadata: Metadata = {
  title: { default: "مدیریت سامانه بالکن", template: "%s | ادمین بالکن" },
  robots: { index: false, follow: false },
};
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return children;
}
