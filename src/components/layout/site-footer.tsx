import Link from "next/link";
import { Brand } from "./brand";
import { InstallApp } from "@/features/pwa/install-app";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="container footer-inner">
        <Brand />
        <p>برای ساختمان‌هایی که زندگی در آن‌ها جریان دارد.</p>
        <nav aria-label="لینک‌های پایین صفحه">
          <Link href="/#faq">پرسش‌های متداول</Link>
          <Link href="/demo">مشاهدهٔ دمو</Link>
          <InstallApp />
        </nav>
      </div>
      <div className="container footer-bottom">
        <span>بالکن؛ مدیریت منظم، همسایگی بهتر.</span>
        <span>نسخهٔ اولیه · در حال توسعه</span>
      </div>
    </footer>
  );
}
