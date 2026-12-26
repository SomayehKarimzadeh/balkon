import { cookies } from "next/headers";
import { LoginAction } from "@/features/auth/login-action";
import { ArrowUpLeft, Check, Layers3, Play } from "lucide-react";
import { ActionLink } from "@/components/ui/action-link";
import { DashboardPreview } from "@/features/demo/dashboard-preview";

export async function Hero() {
  const hasToken = Boolean((await cookies()).get("balkon_token")?.value);
  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="container hero-grid">
        <div className="hero-copy">
          <span className="section-label">
            <span className="online-dot" /> یک نگاه تازه به مدیریت ساختمان
          </span>
          <h1 id="hero-title">
            مدیریت ساختمان،
            <br />
            <span>ساده‌تر از همیشه.</span>
          </h1>
          <p className="hero-description">
            ساختمان، فقط چند دیوار و چند واحد نیست.
            <br className="desktop-break" /> بالکن، فضایی برای نظم بیشتر در امور آپارتمان و ارتباط
            بهتر میان مدیر و همسایه‌هاست.
          </p>
          <div className="hero-actions">
            <LoginAction hasToken={hasToken} />
            <ActionLink href="/demo" variant="secondary">
              <Play size={17} aria-hidden="true" /> مشاهدهٔ دمو
            </ActionLink>
          </div>
          <div className="hero-footnote">
            <Check size={16} aria-hidden="true" />
            <span>آشنایی با محیط سامانه، بدون نیاز به ثبت‌نام</span>
          </div>
        </div>
        <div className="hero-visual">
          <div className="visual-topline">
            <span>
              <span className="online-dot" /> نگاهی به محیط بالکن
            </span>
            <span dir="ltr">BALKON / OVERVIEW</span>
          </div>
          <DashboardPreview />
          <div className="floating-note">
            <span className="floating-icon">
              <Layers3 size={21} aria-hidden="true" />
            </span>
            <div>
              <strong>یک ساختمان، یک فضای مشترک</strong>
              <span>شروعی برای مدیریت منظم‌تر</span>
            </div>
            <ArrowUpLeft size={19} aria-hidden="true" />
          </div>
        </div>
      </div>
      <div className="container hero-bottom">
        <span>برای مدیران ساختمان و همسایه‌ها</span>
        <span className="hero-bottom-line" />
        <span>منظم‌تر مدیریت کنیم، آسوده‌تر زندگی کنیم.</span>
      </div>
    </section>
  );
}
