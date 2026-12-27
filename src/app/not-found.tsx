import { ActionLink } from "@/components/ui/action-link";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main
        id="main-content"
        className="status-page min-h-[65vh] py-[65px] grid place-items-center ui-public-container w-[min(1200px,_calc(100%_-_96px))] mx-auto max-[1101px]:w-[calc(100%_-_64px)] max-[801px]:w-[calc(100%_-_40px)] max-[521px]:w-[calc(100%_-_36px)]"
      >
        <div className="status-card flex flex-col items-center max-w-[520px] text-center gap-[18px] [&_h1]:text-[35px] [&_h1]:[font-weight:750] [&_h1]:leading-[1.8] [&_p]:text-muted [&_p]:text-[14px] [&_p]:leading-[2.1] [&_p]:mb-[7px] max-[521px]:[&_h1]:text-[29px] max-[521px]:[&_p]:text-[12px]">
          <span className="section-label inline-flex items-center gap-[9px] text-[color:var(--brand-strong)] text-[12px] [font-weight:550]">
            خطای ۴۰۴
          </span>
          <h1>این صفحه پیدا نشد.</h1>
          <p>ممکن است نشانی تغییر کرده باشد. از صفحهٔ اصلی ادامه دهید.</p>
          <ActionLink href="/">بازگشت به صفحهٔ اصلی</ActionLink>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
