"use client";
import { useState } from "react";
import { House, KeyRound, UsersRound } from "lucide-react";
import { BuildingSectionPreview, PreviewFeatureCard } from "../shared/building-section-preview";

export function BuildingResidentsSection() {
  const [view, setView] = useState<"units" | "residents">("units");
  return (
    <div className="grid min-w-0 gap-4">
      <div
        role="group"
        aria-label="انتخاب واحدها یا ساکنان"
        className="flex w-fit max-w-full gap-1 rounded-xl border border-line bg-surface p-1 shadow-sm"
      >
        <button
          type="button"
          aria-pressed={view === "units"}
          onClick={() => setView("units")}
          className="inline-flex min-h-12 items-center gap-2 rounded-lg px-4 text-base font-semibold text-muted transition-colors aria-[pressed=false]:hover:bg-soft aria-pressed:bg-brand aria-pressed:text-white"
        >
          <House size={19} aria-hidden="true" /> واحدها
        </button>
        <button
          type="button"
          aria-pressed={view === "residents"}
          onClick={() => setView("residents")}
          className="inline-flex min-h-12 items-center gap-2 rounded-lg px-4 text-base font-semibold text-muted transition-colors aria-[pressed=false]:hover:bg-soft aria-pressed:bg-brand aria-pressed:text-white"
        >
          <UsersRound size={19} aria-hidden="true" /> ساکنان
        </button>
      </div>
      <BuildingSectionPreview
        title={view === "units" ? "واحدهای ساختمان" : "ساکنان ساختمان"}
        description={
          view === "units"
            ? "اطلاعات هر واحد و ارتباط آن با مالک و ساکنان"
            : "دسترسی به اطلاعات مالک، مستأجر و اعضای خانواده در کنار واحد مرتبط"
        }
        icon={view === "units" ? House : UsersRound}
        actionLabel={view === "units" ? "افزودن واحد" : "افزودن ساکن"}
        searchLabel={
          view === "units" ? "جست‌وجوی شماره واحد یا نام شخص" : "جست‌وجوی نام ساکن یا شماره واحد"
        }
      >
        <div className="grid gap-4 md:grid-cols-2">
          {view === "units" ? (
            <>
              <PreviewFeatureCard
                title="مشخصات هر واحد"
                description="هر واحد کارت مشخصی خواهد داشت؛ شماره، موقعیت و وضعیت سکونت در یک نگاه دیده می‌شود."
                icon={House}
                fields={["شماره واحد", "بلوک و طبقه", "مساحت", "وضعیت سکونت"]}
              />
              <PreviewFeatureCard
                title="مالک و ساکنان واحد"
                description="با انتخاب یک واحد، اطلاعات مالک، مستأجر و اعضای خانواده همان واحد نمایش داده می‌شود."
                icon={KeyRound}
                fields={["مالک", "مستأجر", "اعضای خانواده"]}
              />
            </>
          ) : (
            <>
              <PreviewFeatureCard
                title="فهرست ساکنان"
                description="اطلاعات هر شخص در کنار نقش و واحد مرتبط قرار می‌گیرد تا پیدا کردن افراد آسان باشد."
                icon={UsersRound}
                fields={["نام و نام خانوادگی", "نقش در واحد", "واحد مرتبط"]}
              />
              <PreviewFeatureCard
                title="ارتباط افراد با واحدها"
                description="مالکیت و سکونت جدا نمایش داده می‌شوند تا مشخص باشد هر شخص با کدام واحد ارتباط دارد."
                icon={KeyRound}
                fields={["مالکیت", "سکونت", "اعضای خانواده"]}
              />
            </>
          )}
        </div>
      </BuildingSectionPreview>
    </div>
  );
}
