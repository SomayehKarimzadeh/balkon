import { ArrowLeft, MousePointer2 } from "lucide-react";
import { ActionLink } from "@/components/ui/action-link";

export function DemoBanner() {
  return (
    <section id="preview" className="container demo-banner" aria-labelledby="demo-title">
      <div className="banner-pattern" aria-hidden="true">
        <MousePointer2 size={65} strokeWidth={1} />
      </div>
      <div className="banner-copy">
        <span className="section-label">پیش از شروع، نگاهی بیندازید</span>
        <h2 id="demo-title">بالکن را از نزدیک ببینید.</h2>
        <p>
          یک ساختمان نمونه، چند واحد و تابلوی اعلانات؛
          <br />
          فرصتی برای آشنایی با محیطی که در حال ساخت آن هستیم.
        </p>
      </div>
      <div className="banner-action">
        <ActionLink href="/demo" variant="light">
          ورود به نسخهٔ نمایشی <ArrowLeft size={19} aria-hidden="true" />
        </ActionLink>
        <span>داده‌های ساختگی · بدون ثبت‌نام</span>
      </div>
    </section>
  );
}
