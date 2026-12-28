import Link from "next/link";
import { ArrowLeft, Building2, Check, MonitorSmartphone, Play } from "lucide-react";
import { ProductScreenshots } from "./product-screenshots";

export function Hero() {
  return (
    <section
      aria-labelledby="hero-title"
      className="overflow-hidden border-b border-slate-200 bg-linear-to-bl from-[#f7f9fc] via-[#f5f7fb] to-[#fff8ed]"
    >
      <div className="mx-auto grid w-full max-w-[1320px] items-center gap-9 px-4 py-10 sm:px-6 sm:py-14 lg:grid-cols-[0.85fr_1.15fr] lg:gap-10 lg:px-8 lg:py-20">
        <div className="min-w-0 text-right">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#e5d7bc] bg-[#fff7e7] px-3 py-1.5 text-sm font-medium text-[#765522]">
            <Building2 size={17} aria-hidden="true" />
            مدیریت ساختمان، در یک جای مشخص
          </span>
          <h1
            id="hero-title"
            className="mt-5 text-[clamp(30px,3.2vw,48px)] font-extrabold leading-[1.65] tracking-tight text-[#0c2944]"
          >
            ساختمان شما،
            <br />
            <span className="text-[#177d70]">منظم‌تر و آسوده‌تر.</span>
          </h1>
          <p className="mt-5 max-w-lg text-base leading-8 text-slate-600">
            از موجودی و شارژ ساختمان تا وضعیت واحدها و درخواست‌های ساکنان؛ اطلاعاتی که برای مدیریت
            روزانه لازم دارید، در یک پنل ساده و خوانا.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link
              href="#building-request"
              className="inline-flex min-h-12 items-center justify-center gap-3 rounded-xl bg-[#123b63] px-5 py-3 text-base font-bold text-white shadow-sm transition hover:bg-[#0b2b4c]"
            >
              درخواست راه‌اندازی ساختمان
              <ArrowLeft size={18} aria-hidden="true" />
            </Link>
            <Link
              href="/demo"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-base font-semibold text-[#123b63] hover:bg-slate-50"
            >
              <Play size={18} aria-hidden="true" />
              مشاهده دمو
            </Link>
          </div>
          <ul className="mt-6 grid gap-2 text-sm leading-7 text-slate-600 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
            <li className="flex items-center gap-2">
              <Check size={17} className="shrink-0 text-emerald-700" aria-hidden="true" />
              گزارش‌های مالی در یک نگاه
            </li>
            <li className="flex items-center gap-2">
              <MonitorSmartphone
                size={17}
                className="shrink-0 text-emerald-700"
                aria-hidden="true"
              />
              قابل استفاده در موبایل و رایانه
            </li>
          </ul>
        </div>
        <ProductScreenshots />
      </div>
    </section>
  );
}
