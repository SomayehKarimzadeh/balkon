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
    <section
      id="faq"
      className="section py-[78px] max-[801px]:py-13 max-[521px]:py-11 faq-section"
      aria-labelledby="faq-title"
    >
      <div className="ui-public-container w-[min(1200px,_calc(100%_-_96px))] mx-auto max-[1101px]:w-[calc(100%_-_64px)] max-[801px]:w-[calc(100%_-_40px)] max-[521px]:w-[calc(100%_-_36px)] faq-grid [&_h2]:mt-[10px] grid grid-cols-[0.9fr_1.3fr] gap-20 [&_.section-description]:mt-[14px] max-[1101px]:gap-10 max-[801px]:grid-cols-[1fr] max-[801px]:gap-7 max-[801px]:[&_>_div:first-child]:text-center max-[801px]:[&_.section-description_br]:hidden">
        <div>
          <span className="section-label inline-flex items-center gap-[9px] text-[color:var(--brand-strong)] text-[12px] [font-weight:550]">
            پاسخ‌های روشن، انتخاب راحت‌تر
          </span>
          <h2 id="faq-title">پرسش‌های متداول دربارهٔ بالکن</h2>
          <p className="section-description text-muted text-[13px] leading-[2.1]">
            چند نکته برای آشنایی بیشتر
            <br />
            با بالکن و نسخهٔ اولیهٔ آن.
          </p>
        </div>
        <div className="faq-list">
          {questions.map(({ question, answer }) => (
            <details
              className="faq-item [border-bottom:1px_solid_var(--line)] [&:first-child]:[border-top:1px_solid_var(--line)] [&_summary]:flex [&_summary]:items-center [&_summary]:justify-between [&_summary]:gap-5 [&_summary]:list-none [&_summary]:text-[13px] [&_summary]:[font-weight:550] [&_summary]:py-[21px] [&_summary]:px-0 [&_summary::-webkit-details-marker]:hidden [&_summary_svg]:text-[color:var(--brand-strong)] [&_summary_svg]:shrink-0 [&_summary_svg]:[transition:transform_0.2s] [&[open]_summary_svg]:[transform:rotate(45deg)] [&_p]:text-muted [&_p]:text-[12px] [&_p]:pb-[22px] [&_p]:leading-[2.2] max-[521px]:[&_summary]:text-[12px] max-[521px]:[&_summary]:py-[19px] max-[521px]:[&_summary]:gap-[15px]"
              key={question}
            >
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
