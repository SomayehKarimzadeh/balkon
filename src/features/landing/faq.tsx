import { Plus } from "lucide-react";

const questions = [
  {
    question: "بالکن چیست و برای چه کسانی طراحی می‌شود؟",
    answer:
      "بالکن یک سامانهٔ در حال توسعه برای مدیریت ساختمان و آپارتمان است. هدف آن، ایجاد محیطی منظم برای مدیران ساختمان و دسترسی ساده‌تر ساکنان به اطلاعات مرتبط با ساختمان است.",
  },
  {
    question: "برای مشاهدهٔ دمو به ثبت‌نام نیاز دارم؟",
    answer:
      "خیر. نسخهٔ نمایشی بدون ساخت حساب در دسترس است. اطلاعات واحدها و اطلاعیه‌ها کاملاً ساختگی‌اند و تغییر یا ثبت اطلاعات واقعی در این نسخه انجام نمی‌شود.",
  },
  {
    question: "آیا مدیریت شارژ و حسابداری در حال حاضر فعال است؟",
    answer:
      "خیر. مدیریت شارژ، محاسبات مالی و حسابداری ساختمان برای مراحل بعدی پروژه در نظر گرفته شده‌اند و در نسخهٔ فعلی فعال نیستند.",
  },
  {
    question: "آیا می‌توانم با موبایل از سامانه استفاده کنم؟",
    answer:
      "صفحهٔ معرفی و پیش‌نمایش بالکن برای نمایش در موبایل، تبلت و رایانه طراحی شده‌اند. برای مشاهدهٔ نسخهٔ فعلی، به نصب برنامه نیاز ندارید.",
  },
];

export function Faq() {
  return (
    <section id="faq" className="section faq-section" aria-labelledby="faq-title">
      <div className="container faq-grid">
        <div>
          <span className="section-label">پاسخ‌های روشن، انتخاب راحت‌تر</span>
          <h2 id="faq-title">پرسش‌های متداول دربارهٔ بالکن</h2>
          <p className="section-description">
            چند نکته برای آشنایی بیشتر
            <br />
            با بالکن و نسخهٔ اولیهٔ آن.
          </p>
        </div>
        <div className="faq-list">
          {questions.map(({ question, answer }) => (
            <details className="faq-item" key={question}>
              <summary>
                {question}
                <Plus size={19} aria-hidden="true" />
              </summary>
              <p>{answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
