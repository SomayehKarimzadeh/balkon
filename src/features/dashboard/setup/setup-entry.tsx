"use client";
import { useState } from "react";
import { ArrowLeft, FileSpreadsheet, Rocket, Zap } from "lucide-react";
import { SetupDialog } from "./setup-dialog";
export function SetupEntry({ compact = false }: { compact?: boolean }) {
  const [open, setOpen] = useState(false);
  return (
    <section
      className={`[border:1px_solid_#e2e8f0] rounded-[20px] bg-white p-4 max-[601px]:p-3 ${compact ? "flex flex-col h-full p-6 [&_.ui-setup-launch]:flex-1 [&_.ui-setup-launch]:grid [&_.ui-setup-launch]:grid-cols-[48px_minmax(0,_1fr)] [&_.ui-setup-launch]:[align-content:center] [&_.ui-setup-launch]:gap-4 [&_.ui-setup-launch]:border-0 [&_.ui-setup-launch]:rounded-[0] [&_.ui-setup-launch]:bg-white [&_.ui-setup-launch]:[padding:12px_0_0] [&_.ui-setup-launch:hover]:[box-shadow:none] [&_.ui-setup-launchIcon]:w-[48px] [&_.ui-setup-launchIcon]:h-[48px] [&_.ui-setup-launchIcon]:[background:#edf4ff] [&_.ui-setup-launchText_strong]:text-[17px] [&_.ui-setup-launchText_>_span:last-child]:text-[14px] [&_.ui-setup-launchText_>_span:last-child]:text-[color:#4b5e73] [&_.ui-setup-launchCta]:[grid-column:1_/_-1] [&_.ui-setup-launchCta]:w-full [&_.ui-setup-launchCta]:min-h-[48px] [&_.ui-setup-launchCta]:mt-1 [&_.ui-setup-launchCta]:[background:#164a7a] [&_.ui-setup-launchCta]:text-[16px]" : ""}`}
      aria-label="دسترسی سریع"
    >
      <h2 className="flex items-center gap-2 mb-3 text-[color:#163653] text-[14px] font-bold [&_svg]:text-[color:#2563eb]">
        <Zap size={17} aria-hidden="true" />
        دسترسی سریع
      </h2>
      <button
        type="button"
        className="ui-setup-launch flex w-full items-center gap-4 [border:1px_solid_#d5e5fb] rounded-[16px] [background:linear-gradient(110deg,_#f8fbff,_#edf5ff)] p-5 text-[color:#153956] text-start cursor-pointer [transition:border-color_0.2s,_box-shadow_0.2s] [&:hover]:[border-color:#93b8f5] [&:hover]:[box-shadow:0_4px_16px_#2563eb0d] [&:focus-visible]:[outline:3px_solid_#93b8f5] [&:focus-visible]:[outline-offset:3px] max-[601px]:flex-wrap max-[601px]:p-4 max-[601px]:gap-3"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
      >
        <span className="ui-setup-launchIcon grid place-items-center w-[56px] h-[56px] shrink-0 rounded-[17px] text-[color:#2563eb] bg-white [border:1px_solid_#dfebfb] max-[601px]:w-[44px] max-[601px]:h-[44px] max-[601px]:rounded-[12px]">
          <Rocket size={25} aria-hidden="true" />
        </span>
        <span className="grid gap-[5px] flex-1 min-w-0 [&_strong]:text-[15px] [&_strong]:leading-[1.8] [&_>_span:last-child]:text-[color:#60748b] [&_>_span:last-child]:text-[15px] [&_>_span:last-child]:leading-[1.9] max-[601px]:[flex-basis:calc(100%_-_60px)]">
          <span className="text-[color:#2563eb] text-[14px] font-bold">شروع راه‌اندازی</span>
          <strong>اطلاعات ساختمان را یک‌جا وارد کنید</strong>
          <span>فایل نمونه را تکمیل کنید و اطلاعات واحدها را پیش از ثبت بررسی کنید.</span>
        </span>
        <span className="ui-setup-launchCta flex justify-center items-center gap-2 rounded-[11px] [background:#2563eb] py-3 px-4 text-white text-[15px] font-bold shrink-0 max-[601px]:w-full">
          <FileSpreadsheet size={17} aria-hidden="true" />
          انتخاب فایل
          <ArrowLeft size={17} aria-hidden="true" />
        </span>
      </button>
      {open && <SetupDialog onClose={() => setOpen(false)} />}
    </section>
  );
}
