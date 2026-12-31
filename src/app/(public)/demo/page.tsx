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
    <main
      id="main-content"
      className="ui-public-container w-[min(1200px,_calc(100%_-_96px))] mx-auto max-[1101px]:w-[calc(100%_-_64px)] max-[801px]:w-[calc(100%_-_40px)] max-[521px]:w-[calc(100%_-_36px)] demo-page [padding-block:55px_85px] max-[521px]:[padding-block:35px_50px]"
    >
      <div className="demo-page-heading text-center [&_h1]:text-[40px] [&_h1]:font-extrabold [&_h1]:mt-[10px] [&_p]:text-muted [&_p]:mt-[10px] [&_p]:text-[14px] max-[521px]:[&_h1]:text-[31px] max-[521px]:[&_p]:text-[12px]">
        <span className="section-label inline-flex items-center gap-[9px] text-[color:var(--brand-strong)] text-[12px] [font-weight:550]">
          پیش‌نمایش بالکن
        </span>
        <h1>یک نگاه از نزدیک.</h1>
        <p>بین بخش‌ها جابه‌جا شوید و با محیط پیشنهادی سامانه آشنا شوید.</p>
      </div>
      <div className="demo-disclaimer max-w-[880px] py-[14px] px-5 my-7 mx-auto [border:1px_solid_var(--line)] [background:var(--surface-soft)] rounded-[9px] text-[12px] text-warning max-[521px]:text-[11px] max-[521px]:py-[13px] max-[521px]:px-[15px]">
        این محیط صرفاً نمایشی است؛ اطلاعات ساختگی‌اند و ثبت اطلاعات، ورود واقعی و عملیات مالی فعال
        نیست.
      </div>
      <RolePreview />
      <DemoExplorer />
    </main>
  );
}
