import { cookies } from "next/headers";
import { LoginAction } from "@/features/auth/login-action";
import { ArrowUpLeft, Check, Layers3, Play } from "lucide-react";
import { ActionLink } from "@/components/ui/action-link";
import { DashboardPreview } from "@/features/demo/dashboard-preview";
export async function Hero() {
  const hasToken = Boolean((await cookies()).get("balkon_token")?.value);
  return (
    <section
      className="hero relative overflow-hidden [background:radial-gradient(ellipse_at_18%_44%,_#e5edf6_0,_transparent_53%),_var(--canvas)] [border-bottom:1px_solid_var(--line)] max-[521px]:[&_.section-label]:text-[10px]"
      aria-labelledby="hero-title"
    >
      <div className="ui-public-container w-[min(1200px,_calc(100%_-_96px))] mx-auto max-[1101px]:w-[calc(100%_-_64px)] max-[801px]:w-[calc(100%_-_40px)] max-[521px]:w-[calc(100%_-_36px)] hero-grid grid grid-cols-[1fr_1.08fr] gap-16 items-center pt-[82px] pb-[78px] min-[1500px]:pt-25 min-[1500px]:pb-[95px] max-[1101px]:gap-[30px] max-[1101px]:py-15 max-[801px]:grid-cols-[1fr] max-[801px]:gap-[45px] max-[801px]:pt-12 max-[801px]:pb-[38px] max-[521px]:pt-[34px] max-[521px]:gap-[35px]">
        <div className="hero-copy [&_h1]:mt-[21px] [&_h1]:text-[clamp(36px,_3.5vw,_51px)] [&_h1]:[font-weight:850] [&_h1]:leading-[1.65] [&_h1]:tracking-[-1.7px] [&_h1_>_span]:text-[color:var(--brand-strong)] max-[1101px]:[&_h1]:text-[39px] max-[801px]:text-center max-[801px]:[&_h1]:text-[44px] max-[801px]:[&_h1]:mt-4 max-[521px]:[&_h1]:text-[clamp(31px,_8.5vw,_42px)] max-[521px]:[&_h1]:tracking-[-1px]">
          <span className="section-label inline-flex items-center gap-[9px] text-[color:var(--brand-strong)] text-[12px] [font-weight:550]">
            <span className="online-dot inline-block w-[6px] h-[6px] rounded-[50%] [background:var(--accent)] shrink-0" />{" "}
            یک نگاه تازه به مدیریت ساختمان
          </span>
          <h1 id="hero-title">
            مدیریت ساختمان،
            <br />
            <span>ساده‌تر از همیشه.</span>
          </h1>
          <p className="hero-description mt-5 text-muted text-[14px] leading-[2.25] max-w-[430px] max-[801px]:mx-auto max-[801px]:max-w-[460px] max-[521px]:text-[12px] max-[521px]:mt-[15px] max-[521px]:leading-[2.2]">
            ساختمان، فقط چند دیوار و چند واحد نیست.
            <br className="desktop-break max-[521px]:hidden" /> بالکن، فضایی برای نظم بیشتر در امور
            آپارتمان و ارتباط بهتر میان مدیر و همسایه‌هاست.
          </p>
          <div className="hero-actions flex gap-3 mt-[30px] flex-wrap [&_.action-link--secondary]:text-[color:var(--on-accent-soft)] [&_.action-link--secondary]:[background:var(--accent-soft)] [&_.action-link--secondary]:[border-color:#e6d3ac] [&_.action-link--secondary:hover]:[background:var(--accent-hover)] max-[801px]:justify-center max-[521px]:mt-6 max-[521px]:gap-[9px] max-[521px]:[&_.action-link]:px-[17px] max-[521px]:[&_.action-link]:text-[12px] max-[521px]:[&_.action-link]:min-h-[49px] max-[521px]:[&_.action-link]:gap-[13px]">
            <LoginAction hasToken={hasToken} />
            <ActionLink href="/demo" variant="secondary">
              <Play size={17} aria-hidden="true" /> مشاهدهٔ دمو
            </ActionLink>
          </div>
          <div className="hero-footnote flex items-center gap-[7px] mt-5 text-muted text-[10px] [&_svg]:text-[color:var(--brand-strong)] max-[801px]:justify-center max-[521px]:text-[9px] max-[521px]:mt-[15px]">
            <Check size={16} aria-hidden="true" />
            <span>آشنایی با محیط سامانه، بدون نیاز به ثبت‌نام</span>
          </div>
        </div>
        <div className="hero-visual relative min-w-0 pb-[29px] [&_.dashboard-preview]:[transform:perspective(1300px)_rotateY(5deg)_rotateX(2deg)] [&_.dashboard-preview]:[transform-origin:center] max-[801px]:max-w-[560px] max-[801px]:w-full max-[801px]:mx-auto max-[801px]:[&_.dashboard-preview]:[transform:none]">
          <div className="visual-topline flex justify-between items-center gap-[15px] [margin:0_4px_14px] text-[10px] text-muted [&_>_span:first-child]:flex [&_>_span:first-child]:items-center [&_>_span:first-child]:gap-[6px] [&_>_span:last-child]:[font-family:Arial,_sans-serif] [&_>_span:last-child]:text-[8px] [&_>_span:last-child]:tracking-[1.4px] max-[521px]:text-[9px] max-[521px]:[&_>_span:last-child]:text-[7px] max-[521px]:[&_>_span:last-child]:tracking-[0.8px]">
            <span>
              <span className="online-dot inline-block w-[6px] h-[6px] rounded-[50%] [background:var(--accent)] shrink-0" />{" "}
              نگاهی به محیط بالکن
            </span>
            <span dir="ltr">BALKON / OVERVIEW</span>
          </div>
          <DashboardPreview />
          <div className="floating-note flex items-center gap-[10px] absolute [bottom:3px] [left:18px] min-h-[65px] py-[10px] px-[15px] [border:1px_solid_var(--line)] bg-white rounded-[10px] [box-shadow:0_12px_32px_#0b2b4c0b] [&_strong]:block [&_strong]:text-[11px] [&_strong]:font-semibold [&_div_>_span]:text-muted [&_div_>_span]:text-[9px] [&_>_svg]:text-[color:var(--accent-strong)] [&_>_svg]:[margin-right:10px] max-[521px]:[left:12px] max-[521px]:[bottom:5px] max-[521px]:min-h-[59px] max-[521px]:py-2 max-[521px]:px-3 max-[521px]:[&_strong]:text-[10px] max-[521px]:[&_div_>_span]:text-[8px]">
            <span className="floating-icon w-[38px] h-[38px] [background:var(--accent-soft)] rounded-[9px] text-[color:var(--accent-strong)] grid place-items-center max-[521px]:w-[32px] max-[521px]:h-[34px]">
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
      <div className="ui-public-container w-[min(1200px,_calc(100%_-_96px))] mx-auto max-[1101px]:w-[calc(100%_-_64px)] max-[801px]:w-[calc(100%_-_40px)] max-[521px]:w-[calc(100%_-_36px)] hero-bottom flex items-center gap-5 text-[10px] text-muted py-5 [border-top:1px_solid_var(--line)] [&_>_span:last-child]:ms-auto max-[801px]:gap-3 max-[801px]:text-[9px] max-[521px]:justify-center max-[521px]:py-[15px] max-[521px]:[&_>_span:last-child]:hidden">
        <span>برای مدیران ساختمان و همسایه‌ها</span>
        <span className="hero-bottom-line h-[1px] [background:var(--line)] w-[38px] max-[801px]:hidden" />
        <span>منظم‌تر مدیریت کنیم، آسوده‌تر زندگی کنیم.</span>
      </div>
    </section>
  );
}
