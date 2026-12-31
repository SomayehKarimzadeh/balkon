"use client";
import { useState } from "react";
import { ArrowLeft } from "lucide-react";
import { SetupDialog } from "./setup-dialog";
import { SetupIllustration } from "./setup-illustration";

export function SetupEntry({
  compact = false,
  contextCode,
  canImport = true,
}: {
  compact?: boolean;
  contextCode?: string;
  canImport?: boolean;
}) {
  const [open, setOpen] = useState(false);
  return (
    <section
      aria-label="دسترسی سریع"
      className={`grid min-w-0 grid-cols-[72px_minmax(0,1fr)] items-center gap-2.5 rounded-2xl border border-line bg-linear-to-bl from-soft via-surface to-soft p-3 shadow-[0_4px_16px_#163c5b06] sm:grid-cols-[112px_minmax(0,1fr)] sm:gap-3 sm:p-5 lg:grid-cols-[128px_minmax(0,1fr)_auto] lg:gap-5 ${compact ? "h-full" : ""}`}
    >
      <SetupIllustration />
      <div className="min-w-0">
        <h2 className="text-[15px] font-extrabold text-ink sm:text-lg">از اینجا شروع کنید</h2>
        <p className="mt-1 text-[13px] leading-6 text-muted sm:text-sm sm:leading-7">
          اطلاعات واحدها و ساکنان را با فایل نمونه وارد و پیش از ثبت بررسی کنید.
        </p>
        <ol
          aria-label="مراحل راه‌اندازی"
          className="mt-1.5 flex flex-col gap-0.5 text-[13px] leading-5 text-ink sm:mt-2 sm:flex-row sm:flex-wrap sm:gap-x-4 sm:gap-y-1 sm:text-sm sm:leading-6"
        >
          {["دریافت نمونه", "ارسال فایل", "بررسی و ثبت"].map((label, index) => (
            <li key={label} className="inline-flex items-center gap-1.5">
              <span className="grid size-[18px] shrink-0 place-items-center rounded-full bg-soft text-xs font-bold text-ink sm:size-5 sm:text-sm">
                {(index + 1).toLocaleString("fa-IR")}
              </span>
              {label}
            </li>
          ))}
        </ol>
      </div>
      <button
        type="button"
        aria-label="اطلاعات ساختمان را یک‌جا وارد کنید؛ شروع راه‌اندازی"
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen(true)}
        className="group col-span-2 inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#153c60] px-4 py-2.5 text-sm font-bold text-white shadow-sm transition-colors hover:bg-[#0e2e4b] focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-[#277baa] active:bg-[#092439] sm:px-5 sm:py-3 sm:text-base lg:col-span-1"
      >
        شروع راه‌اندازی
        <ArrowLeft size={18} aria-hidden="true" className="size-4 sm:size-[18px]" />
      </button>
      {open && (
        <SetupDialog
          canImport={canImport}
          contextCode={contextCode}
          onClose={() => setOpen(false)}
        />
      )}
    </section>
  );
}
