import { ActionLink } from "@/components/ui/action-link";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main id="main-content" className="status-page container">
        <div className="status-card">
          <span className="section-label">خطای ۴۰۴</span>
          <h1>این صفحه پیدا نشد.</h1>
          <p>ممکن است نشانی تغییر کرده باشد. از صفحهٔ اصلی ادامه دهید.</p>
          <ActionLink href="/">بازگشت به صفحهٔ اصلی</ActionLink>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
