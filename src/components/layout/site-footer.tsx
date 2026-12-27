import Link from "next/link";
import { Brand } from "./brand";
import { InstallApp } from "@/features/pwa/install-app";
export function SiteFooter() {
  return (
    <footer className="site-footer [&_nav_a]:[transition:color_0.2s] [&_nav_a:hover]:text-[color:var(--brand-strong)] [background:var(--canvas)] [border-top:1px_solid_var(--line)]">
      <div className="ui-public-container w-[min(1200px,_calc(100%_-_96px))] mx-auto max-[1101px]:w-[calc(100%_-_64px)] max-[801px]:w-[calc(100%_-_40px)] max-[521px]:w-[calc(100%_-_36px)] footer-inner flex items-center justify-between gap-[25px] py-8 [&_>_p]:text-[11px] [&_>_p]:text-muted [&_nav]:flex [&_nav]:flex-wrap [&_nav]:items-center [&_nav]:gap-y-3 [&_nav]:gap-x-[25px] [&_nav]:text-[11px] [&_.brand-name]:text-[26px] [&_.brand-mark]:w-[32px] [&_.brand-mark]:h-[52px] max-[1101px]:[&_>_p]:hidden max-[521px]:flex-col max-[521px]:items-start max-[521px]:gap-6 max-[521px]:py-7 max-[521px]:[&_nav]:gap-[23px] max-[521px]:[&_nav]:text-[12px]">
        <Brand />
        <p>برای ساختمان‌هایی که زندگی در آن‌ها جریان دارد.</p>
        <nav aria-label="لینک‌های پایین صفحه">
          <Link href="/#faq">پرسش‌های متداول</Link>
          <Link href="/demo">مشاهدهٔ دمو</Link>
          <InstallApp />
        </nav>
      </div>
      <div className="ui-public-container w-[min(1200px,_calc(100%_-_96px))] mx-auto max-[1101px]:w-[calc(100%_-_64px)] max-[801px]:w-[calc(100%_-_40px)] max-[521px]:w-[calc(100%_-_36px)] footer-bottom flex items-center justify-between gap-5 [border-top:1px_solid_var(--line)] text-muted text-[10px] py-[17px] max-[521px]:items-start max-[521px]:flex-col max-[521px]:gap-[5px] max-[521px]:text-[9px]">
        <span>بالکن؛ مدیریت منظم، همسایگی بهتر.</span>
        <span>نسخهٔ اولیه · در حال توسعه</span>
      </div>
    </footer>
  );
}
