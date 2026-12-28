"use client";

import type { ComponentProps } from "react";
import { ArrowLeft, Building2, ClipboardList, MessageCircle, Phone, Send } from "lucide-react";

function ContactField({ label, ...input }: ComponentProps<"input"> & { label: string }) {
  return (
    <label className="grid min-w-0 gap-2 text-base font-medium text-brand">
      {label}
      <input
        {...input}
        className="min-h-[52px] w-full min-w-0 rounded-xl border border-slate-300 bg-white px-3 text-right text-base font-normal placeholder:text-slate-400 focus:border-brand focus:outline-2 focus:outline-offset-2 focus:outline-brand"
      />
    </label>
  );
}

export function BuildingInquiry() {
  return (
    <section
      id="building-request"
      aria-labelledby="building-request-title"
      className="scroll-mt-6 border-y border-slate-200 bg-[#f3f6fa] py-12 sm:py-16"
    >
      <div className="mx-auto grid w-full max-w-[1200px] gap-7 px-4 sm:px-6 lg:grid-cols-[0.8fr_1.2fr] lg:gap-10 lg:px-8">
        <div className="min-w-0 lg:pt-5">
          <span className="inline-flex items-center gap-2 rounded-full bg-[#e6f4ef] px-3 py-1.5 text-sm font-semibold text-[#176d5b]">
            <Building2 size={17} aria-hidden="true" />
            شروع همکاری با بالکن
          </span>
          <h2
            id="building-request-title"
            className="mt-4 text-2xl! font-extrabold leading-[1.8]! text-[#12334f] sm:text-3xl!"
          >
            برای ساختمان شما،
            <br />
            از همین‌جا شروع کنیم.
          </h2>
          <p className="mt-4 max-w-md text-base leading-8 text-slate-600">
            اطلاعات اولیه ساختمان و راه تماس خود را وارد کنید. این اطلاعات کمک می‌کند درباره
            راه‌اندازی بالکن برای ساختمان شما دقیق‌تر صحبت کنیم.
          </p>
          <ol className="mt-7 grid gap-5">
            {[
              {
                Icon: ClipboardList,
                title: "معرفی کوتاه ساختمان",
                text: "نام ساختمان، شهر و تعداد واحدها را بنویسید.",
              },
              {
                Icon: Phone,
                title: "یک راه برای ارتباط",
                text: "شماره‌ای وارد کنید که بتوانیم با شما تماس بگیریم.",
              },
              {
                Icon: MessageCircle,
                title: "نیاز شما مهم است",
                text: "اگر سؤال یا نیاز مشخصی دارید، در توضیحات بنویسید.",
              },
            ].map(({ Icon, title, text }) => (
              <li key={title} className="flex items-start gap-3">
                <span className="grid size-11 shrink-0 place-items-center rounded-xl border border-slate-200 bg-white text-brand">
                  <Icon size={21} aria-hidden="true" />
                </span>
                <div>
                  <h3 className="text-base font-bold text-brand">{title}</h3>
                  <p className="mt-1 text-sm leading-7 text-slate-600">{text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
        <form
          aria-label="درخواست راه‌اندازی ساختمان"
          onSubmit={(event) => event.preventDefault()}
          className="min-w-0 rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_4px_20px_#0c294406] sm:p-7"
        >
          <div className="mb-6 flex items-start justify-between gap-3">
            <div>
              <h3 className="text-lg font-bold text-brand">اطلاعات ساختمان و راه تماس</h3>
              <p className="mt-1 text-sm leading-7 text-slate-500">
                تکمیل فرم فقط چند دقیقه زمان می‌برد.
              </p>
            </div>
            <Building2 size={27} className="shrink-0 text-[#aa8241]" aria-hidden="true" />
          </div>
          <div className="grid min-w-0 gap-4 sm:grid-cols-2">
            <ContactField
              label="نام و نام خانوادگی"
              name="contactName"
              autoComplete="name"
              placeholder="نام فرد پاسخ‌گو"
              maxLength={100}
              required
            />
            <ContactField
              label="شماره موبایل"
              name="mobile"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              dir="ltr"
              placeholder="۰۹۱۲۳۴۵۶۷۸۹"
              maxLength={16}
              required
            />
            <ContactField
              label="نام ساختمان"
              name="buildingName"
              autoComplete="organization"
              placeholder="مثلاً ساختمان بهار"
              maxLength={120}
              required
            />
            <ContactField
              label="شهر"
              name="city"
              autoComplete="address-level2"
              placeholder="نام شهر"
              maxLength={80}
              required
            />
            <ContactField
              label="تعداد واحدها"
              name="unitsCount"
              inputMode="numeric"
              placeholder="مثلاً ۲۴"
              maxLength={5}
              required
            />
            <label className="grid min-w-0 gap-2 text-base font-medium text-brand">
              نقش شما در ساختمان
              <select
                name="role"
                aria-label="نقش شما در ساختمان"
                defaultValue=""
                required
                className="min-h-[52px] w-full min-w-0 rounded-xl border border-slate-300 bg-white px-3 text-base font-normal focus:border-brand focus:outline-2 focus:outline-offset-2 focus:outline-brand"
              >
                <option value="" disabled>
                  انتخاب کنید
                </option>
                <option value="manager">مدیر ساختمان</option>
                <option value="board_member">عضو هیئت‌مدیره</option>
                <option value="owner">مالک</option>
                <option value="resident">ساکن</option>
                <option value="other">سایر</option>
              </select>
            </label>
            <label className="grid min-w-0 gap-2 text-base font-medium text-brand sm:col-span-2">
              توضیحات{" "}
              <span className="-mt-1 text-sm font-normal text-slate-500">
                اختیاری؛ درباره نیاز یا سؤال خود بنویسید.
              </span>
              <textarea
                name="message"
                rows={3}
                maxLength={1200}
                placeholder="دوست دارید در چه زمینه‌ای بیشتر راهنمایی شوید؟"
                className="w-full min-w-0 resize-y rounded-xl border border-slate-300 bg-white px-3 py-3 text-base font-normal placeholder:text-slate-400 focus:border-brand focus:outline-2 focus:outline-offset-2 focus:outline-brand"
              />
            </label>
          </div>
          <div className="mt-6 border-t border-slate-100 pt-5">
            <button
              type="submit"
              disabled
              aria-describedby="inquiry-availability"
              className="inline-flex min-h-[52px] w-full items-center justify-center gap-2 rounded-xl bg-[#123b63] px-5 py-3 text-base font-bold text-white disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Send size={18} aria-hidden="true" />
              ارسال درخواست
              <ArrowLeft size={17} aria-hidden="true" />
            </button>
            <p
              id="inquiry-availability"
              className="mt-3 text-center text-sm leading-7 text-slate-500"
            >
              امکان ارسال فرم به‌زودی فعال می‌شود. در حال حاضر اطلاعات ارسال یا ذخیره نمی‌شود.
            </p>
          </div>
        </form>
      </div>
    </section>
  );
}
