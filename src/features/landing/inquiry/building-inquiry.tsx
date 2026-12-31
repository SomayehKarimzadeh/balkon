import { Building2, ClipboardList, MessageCircle, Phone } from "lucide-react";

import { InquiryForm } from "./inquiry-form";

export function BuildingInquiry() {
  return (
    <section
      id="building-request"
      aria-labelledby="building-request-title"
      className="scroll-mt-6 border-y border-line bg-soft py-12 sm:py-16"
    >
      <div className="mx-auto grid w-full max-w-[1200px] gap-7 px-4 sm:px-6 lg:grid-cols-[0.8fr_1.2fr] lg:gap-10 lg:px-8">
        <div className="min-w-0 lg:pt-5">
          <span className="inline-flex items-center gap-2 rounded-full bg-soft px-3 py-1.5 text-sm font-semibold text-success">
            <Building2 size={17} aria-hidden="true" />
            شروع همکاری با بالکن
          </span>
          <h2
            id="building-request-title"
            className="mt-4 text-2xl! font-extrabold leading-[1.8]! text-ink sm:text-3xl!"
          >
            برای ساختمان شما،
            <br />
            از همین‌جا شروع کنیم.
          </h2>
          <p className="mt-4 max-w-md text-base leading-8 text-muted">
            اطلاعات اولیه ساختمان و راه تماس خود را وارد کنید. این اطلاعات کمک می‌کند درباره
            راه‌اندازی بالکن برای ساختمان شما دقیق‌تر صحبت کنیم.
          </p>
          <ol className="mt-7 grid gap-5">
            {[
              {
                Icon: ClipboardList,
                title: "معرفی کوتاه ساختمان",
                text: "نام ساختمان و در صورت تمایل نشانی آن را بنویسید.",
              },
              {
                Icon: Phone,
                title: "یک راه برای ارتباط",
                text: "شماره‌ای وارد کنید که بتوانیم با شما تماس بگیریم.",
              },
              {
                Icon: MessageCircle,
                title: "نیاز شما مهم است",
                text: "برای دریافت راهنمایی، گزینه درخواست مشاوره را انتخاب کنید.",
              },
            ].map(({ Icon, title, text }) => (
              <li key={title} className="flex items-start gap-3">
                <span className="grid size-11 shrink-0 place-items-center rounded-xl border border-line bg-surface text-link">
                  <Icon size={21} aria-hidden="true" />
                </span>
                <div>
                  <h3 className="text-base font-bold text-link">{title}</h3>
                  <p className="mt-1 text-sm leading-7 text-muted">{text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
        <InquiryForm />
      </div>
    </section>
  );
}
