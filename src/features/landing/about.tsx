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
    <section className="section about-section" id="about" aria-labelledby="about-title">
      <div className="container">
        <div className="section-heading">
          <div>
            <span className="section-label">نظم بیشتر، دغدغهٔ کمتر</span>
            <h2 id="about-title">امکانات مدیریت ساختمان در بالکن</h2>
          </div>
          <p>
            بالکن برای ساده‌تر شدن مدیریت آپارتمان شکل می‌گیرد.
            <br />
            در نسخهٔ نمایشی، با اولین بخش‌های این مسیر آشنا شوید.
          </p>
        </div>
        <div className="feature-grid">
          {cards.map(({ number, icon: Icon, title, text }) => (
            <article className="feature-card" key={number}>
              <div className="feature-top">
                <span className="feature-icon">
                  <Icon size={25} strokeWidth={1.5} aria-hidden="true" />
                </span>
                <span className="feature-number">{number}</span>
              </div>
              <h3>{title}</h3>
              <p>{text}</p>
              <span className="feature-caption">
                در پیش‌نمایش بالکن <ArrowUpLeft size={16} aria-hidden="true" />
              </span>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
