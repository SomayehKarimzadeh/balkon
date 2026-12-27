import { ArrowUpLeft, BellRing, Building2, PanelsTopLeft } from "lucide-react";
const cards = [
  {
    number: "۰۱",
    icon: Building2,
    title: "ساختمان، با یک نگاه",
    text: "چیدمان اطلاعات واحدها و ساکنان را در یک محیط منظم ببینید.",
  },
  {
    number: "۰۲",
    icon: BellRing,
    title: "خبرها، در جای درست",
    text: "با نمای تابلوی اعلانات و شیوهٔ نمایش اطلاعیه‌های ساختمان آشنا شوید.",
  },
  {
    number: "۰۳",
    icon: PanelsTopLeft,
    title: "محیطی روشن و ساده",
    text: "پیش‌نمایش سامانه را در موبایل یا رایانه، بدون ساخت حساب بررسی کنید.",
  },
];
export function About() {
  return (
    <section
      className="section py-[78px] max-[801px]:py-13 max-[521px]:py-11 about-section"
      id="about"
      aria-labelledby="about-title"
    >
      <div className="ui-public-container w-[min(1200px,_calc(100%_-_96px))] mx-auto max-[1101px]:w-[calc(100%_-_64px)] max-[801px]:w-[calc(100%_-_40px)] max-[521px]:w-[calc(100%_-_36px)]">
        <div className="section-heading flex items-end justify-between gap-[30px] mb-8 [&_h2]:mt-[10px] [&_>_p]:text-muted [&_>_p]:text-[13px] [&_>_p]:leading-[2.1] max-[801px]:block max-[801px]:text-center max-[801px]:[&_>_p]:mt-[15px] max-[521px]:mb-[25px] max-[521px]:[&_>_p]:text-[12px]">
          <div>
            <span className="section-label inline-flex items-center gap-[9px] text-[color:var(--brand-strong)] text-[12px] [font-weight:550]">
              نظم بیشتر، دغدغهٔ کمتر
            </span>
            <h2 id="about-title">امکانات مدیریت ساختمان در بالکن</h2>
          </div>
          <p>
            بالکن برای ساده‌تر شدن مدیریت آپارتمان شکل می‌گیرد.
            <br />
            در نسخهٔ نمایشی، با اولین بخش‌های این مسیر آشنا شوید.
          </p>
        </div>
        <div className="feature-grid grid grid-cols-[repeat(3,_1fr)] gap-5 max-[801px]:gap-3 max-[521px]:grid-cols-[1fr] max-[521px]:gap-[14px]">
          {cards.map(({ number, icon: Icon, title, text }) => (
            <article
              className="feature-card [border:1px_solid_var(--line)] rounded-[12px] [padding:26px_26px_20px] bg-white [&:nth-child(2)_.feature-icon]:text-[color:var(--accent-strong)] [&:nth-child(2)_.feature-icon]:[background:var(--accent-soft)] [&_h3]:text-[18px] [&_h3]:[font-weight:650] [&_p]:text-muted [&_p]:text-[12px] [&_p]:leading-[2.1] [&_p]:mt-3 [&_p]:min-h-[51px] max-[1101px]:[padding:23px_20px_17px] max-[801px]:[padding:20px_15px_15px] max-[801px]:[&_h3]:text-[15px] max-[801px]:[&_p]:text-[11px] max-[801px]:[&_p]:min-h-[70px] max-[521px]:p-[22px] max-[521px]:[&_h3]:text-[18px] max-[521px]:[&_p]:min-h-[0] max-[521px]:[&_p]:text-[12px] max-[521px]:[&_p]:mt-2"
              key={number}
            >
              <div className="feature-top flex items-center justify-between mb-[23px] max-[521px]:mb-[17px]">
                <span className="feature-icon w-[49px] h-[49px] grid place-items-center [background:var(--brand-soft)] text-[color:var(--brand-strong)] rounded-[12px]">
                  <Icon size={25} strokeWidth={1.5} aria-hidden="true" />
                </span>
                <span className="feature-number text-[13px] text-[color:#8190a3]">{number}</span>
              </div>
              <h3>{title}</h3>
              <p>{text}</p>
              <span className="feature-caption flex items-center justify-between gap-[10px] text-[10px] text-[color:var(--brand-strong)] [border-top:1px_solid_var(--line)] mt-[22px] pt-4 max-[521px]:mt-[18px]">
                در پیش‌نمایش بالکن <ArrowUpLeft size={16} aria-hidden="true" />
              </span>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
