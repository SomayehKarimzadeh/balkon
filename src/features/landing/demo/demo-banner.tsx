import { ArrowLeft, MousePointer2 } from "lucide-react";
import { ActionLink } from "@/components/ui/action-link";
export function DemoBanner() {
  return (
    <section
      id="preview"
      className="ui-public-container w-[min(1200px,_calc(100%_-_96px))] mx-auto max-[1101px]:w-[calc(100%_-_64px)] max-[801px]:w-[calc(100%_-_40px)] max-[521px]:w-[calc(100%_-_36px)] demo-banner relative flex items-center justify-between gap-[50px] overflow-hidden py-[45px] px-[54px] [background:var(--brand-deep)] text-[color:#fff] rounded-[15px] [&_.section-label]:text-[color:#eddaa9] [&_h2]:mt-2 [&_h2]:text-[32px] [&_p]:text-[color:#dce5ef] [&_p]:text-[12px] [&_p]:leading-[2.2] [&_p]:mt-[10px] max-[801px]:py-[35px] max-[801px]:px-[30px] max-[801px]:gap-[25px] max-[801px]:[&_h2]:text-[27px] max-[801px]:[&_.action-link]:px-4 max-[801px]:[&_.action-link]:text-[12px] max-[801px]:[&_.action-link]:gap-3 max-[521px]:flex-col max-[521px]:items-start max-[521px]:py-[29px] max-[521px]:px-[25px] max-[521px]:gap-[25px] max-[521px]:rounded-[12px] max-[521px]:[&_h2]:text-[27px] max-[521px]:[&_p]:text-[11px]"
      aria-labelledby="demo-title"
    >
      <div
        className="banner-pattern absolute [inset:0] [background-image:linear-gradient(#ffffff04_1px,_transparent_1px),_linear-gradient(90deg,_#ffffff04_1px,_transparent_1px)] [background-size:32px_32px] [mask-image:linear-gradient(to_right,_black,_transparent)] [&_>_svg]:absolute [&_>_svg]:[left:33%] [&_>_svg]:[top:37%] [&_>_svg]:text-[color:#d9bb80] [&_>_svg]:[transform:rotate(12deg)] [&_>_svg]:opacity-[0.3] max-[521px]:[&_>_svg]:[left:5%] max-[521px]:[&_>_svg]:[top:59%]"
        aria-hidden="true"
      >
        <MousePointer2 size={65} strokeWidth={1} />
      </div>
      <div className="banner-copy relative z-[1]">
        <span className="section-label inline-flex items-center gap-[9px] text-[color:var(--brand-strong)] text-[12px] [font-weight:550]">
          پیش از شروع، نگاهی بیندازید
        </span>
        <h2 id="demo-title">بالکن را از نزدیک ببینید.</h2>
        <p>
          یک ساختمان نمونه، چند واحد و تابلوی اعلانات؛
          <br />
          فرصتی برای آشنایی با محیطی که در حال ساخت آن هستیم.
        </p>
      </div>
      <div className="banner-action relative z-[1] flex items-center flex-col gap-3 shrink-0 [&_>_span]:text-[10px] [&_>_span]:text-[color:#dce5ef] max-[521px]:items-start">
        <ActionLink href="/demo" variant="light">
          ورود به نسخهٔ نمایشی <ArrowLeft size={19} aria-hidden="true" />
        </ActionLink>
        <span>داده‌های ساختگی · بدون ثبت‌نام</span>
      </div>
    </section>
  );
}
