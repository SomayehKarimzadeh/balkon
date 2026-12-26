import type { Metadata } from "next";
import { DemoExplorer } from "@/features/demo/demo-explorer";
import { RolePreview } from "@/features/demo/role-preview";

export const metadata: Metadata = {
  title: "نسخهٔ نمایشی",
  description: "پیش‌نمایش محیط بالکن با واحدها و اطلاعیه‌های ساختگی، بدون نیاز به ثبت‌نام.",
  robots: { index: false, follow: true },
};

export default function DemoPage() {
  return (
    <main id="main-content" className="container demo-page">
      <div className="demo-page-heading">
        <span className="section-label">پیش‌نمایش بالکن</span>
        <h1>یک نگاه از نزدیک.</h1>
        <p>بین بخش‌ها جابه‌جا شوید و با محیط پیشنهادی سامانه آشنا شوید.</p>
      </div>
      <div className="demo-disclaimer">
        این محیط صرفاً نمایشی است؛ اطلاعات ساختگی‌اند و ثبت اطلاعات، ورود واقعی و عملیات مالی فعال
        نیست.
      </div>
      <RolePreview />
      <DemoExplorer />
    </main>
  );
}
