"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { Maximize2, Monitor, Smartphone, X } from "lucide-react";

type Screen = "desktop" | "mobile";
const screenshots = {
  desktop: {
    src: "/images/product/dashboard-desktop.png",
    width: 1440,
    height: 960,
    alt: "محیط پنل مدیر بالکن در رایانه، شامل موجودی، شارژ، وضعیت ساختمان و درخواست‌ها",
  },
  mobile: {
    src: "/images/product/dashboard-mobile.png",
    width: 390,
    height: 844,
    alt: "محیط پنل مدیر بالکن در موبایل، شامل خلاصه مالی و منوی پایین صفحه",
  },
};

function ScreenshotDialog({ screen, onClose }: { screen: Screen; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);
  return (
    <dialog
      ref={ref}
      aria-label="تصویر محیط بالکن"
      onClose={() => {
        if (!ref.current?.open) onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      className="fixed inset-0 m-auto max-h-[92dvh] w-[calc(100%_-_24px)] max-w-[1320px] overflow-y-auto rounded-2xl border border-slate-200 bg-white p-0 text-brand shadow-2xl backdrop:bg-[#06192c]/70 backdrop:backdrop-blur-sm"
    >
      <div className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 py-2">
        <p className="text-sm font-semibold">
          محیط {screen === "desktop" ? "رایانه" : "موبایل"} بالکن · اطلاعات نمونه
        </p>
        <button
          type="button"
          onClick={onClose}
          aria-label="بستن تصویر"
          className="grid size-12 shrink-0 place-items-center rounded-xl hover:bg-slate-100"
        >
          <X size={22} aria-hidden="true" />
        </button>
      </div>
      <Image
        {...screenshots[screen]}
        alt={screenshots[screen].alt}
        sizes="(max-width: 700px) 95vw, 1280px"
        className={
          screen === "mobile" ? "mx-auto h-auto max-h-[78dvh] w-auto max-w-full" : "h-auto w-full"
        }
      />
    </dialog>
  );
}

export function ProductScreenshots() {
  const [preview, setPreview] = useState<Screen | null>(null);
  return (
    <div id="product-preview" className="min-w-0 scroll-mt-6">
      <div className="overflow-hidden rounded-2xl border border-[#d6dfeb] bg-white shadow-[0_16px_50px_#0c294414]">
        <div className="flex items-center justify-between gap-3 border-b border-slate-200 bg-[#f7f9fc] px-4 py-3">
          <span className="flex items-center gap-2 text-sm font-semibold text-[#16334e]">
            <span className="size-2 rounded-full bg-[#1a8b76]" />
            نگاهی به محیط بالکن
          </span>
          <span className="rounded-full border border-slate-200 bg-white px-2 py-0.5 text-xs text-slate-500">
            اطلاعات نمونه
          </span>
        </div>
        <button
          type="button"
          aria-label="بزرگ‌نمایی تصویر پنل بالکن"
          onClick={() => setPreview(window.innerWidth < 640 ? "mobile" : "desktop")}
          className="group relative block w-full bg-[#eef2f7] p-2 text-brand sm:p-0"
        >
          <picture>
            <source media="(max-width: 639px)" srcSet={screenshots.mobile.src} />
            <Image
              {...screenshots.desktop}
              alt="نمایی از پنل مدیر بالکن با اطلاعات نمونه ساختمان"
              sizes="(max-width: 1023px) 95vw, 700px"
              loading="eager"
              className="h-[420px] w-full object-contain sm:h-auto"
            />
          </picture>
          <span className="absolute bottom-3 left-3 inline-flex min-h-12 items-center gap-2 rounded-xl border border-slate-200 bg-white/95 px-3 text-sm font-semibold shadow-sm transition group-hover:bg-white">
            <Maximize2 size={16} aria-hidden="true" />
            بزرگ‌نمایی
          </span>
        </button>
      </div>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-sm text-slate-500">
        <p>تصویر پنل فعلی، با اطلاعات یک ساختمان نمونه</p>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setPreview("desktop")}
            className="inline-flex min-h-12 items-center gap-1.5 rounded-xl px-2 font-semibold text-brand hover:bg-white"
          >
            <Monitor size={17} aria-hidden="true" />
            رایانه
          </button>
          <button
            type="button"
            onClick={() => setPreview("mobile")}
            className="inline-flex min-h-12 items-center gap-1.5 rounded-xl px-2 font-semibold text-brand hover:bg-white"
          >
            <Smartphone size={17} aria-hidden="true" />
            موبایل
          </button>
        </div>
      </div>
      {preview && <ScreenshotDialog screen={preview} onClose={() => setPreview(null)} />}
    </div>
  );
}
