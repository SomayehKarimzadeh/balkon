"use client";
import { useState } from "react";
import { CarFront, CircleParking, House } from "lucide-react";
import { BuildingSectionPreview, PreviewFeatureCard } from "../shared/building-section-preview";

export function BuildingParkingSection() {
  const [view, setView] = useState<"parking" | "cars">("parking");
  return (
    <div className="grid min-w-0 gap-4">
      <div
        role="group"
        aria-label="انتخاب پارکینگ یا خودروها"
        className="flex w-fit max-w-full gap-1 rounded-xl border border-line bg-surface p-1 shadow-sm"
      >
        <button
          type="button"
          aria-pressed={view === "parking"}
          onClick={() => setView("parking")}
          className="inline-flex min-h-12 items-center gap-2 rounded-lg px-4 text-base font-semibold text-muted transition-colors aria-[pressed=false]:hover:bg-soft aria-pressed:bg-brand aria-pressed:text-white"
        >
          <CircleParking size={19} aria-hidden="true" /> پارکینگ‌ها
        </button>
        <button
          type="button"
          aria-pressed={view === "cars"}
          onClick={() => setView("cars")}
          className="inline-flex min-h-12 items-center gap-2 rounded-lg px-4 text-base font-semibold text-muted transition-colors aria-[pressed=false]:hover:bg-soft aria-pressed:bg-brand aria-pressed:text-white"
        >
          <CarFront size={19} aria-hidden="true" /> خودروها
        </button>
      </div>
      <BuildingSectionPreview
        title={view === "parking" ? "پارکینگ‌های ساختمان" : "خودروهای ساختمان"}
        description={
          view === "parking"
            ? "جای پارک‌ها و ارتباط هر پارکینگ با واحد مربوط"
            : "خودروها، پلاک و ارتباط آن‌ها با ساکنان و جای پارک"
        }
        icon={view === "parking" ? CircleParking : CarFront}
        actionLabel={view === "parking" ? "افزودن پارکینگ" : "افزودن خودرو"}
        searchLabel={
          view === "parking"
            ? "جست‌وجوی پارکینگ یا شماره واحد"
            : "جست‌وجوی پلاک، نام مالک یا شماره واحد"
        }
      >
        <div className="grid gap-4 md:grid-cols-2">
          {view === "parking" ? (
            <PreviewFeatureCard
              title="جای پارک‌ها"
              description="شماره و موقعیت هر پارکینگ در کنار واحد مرتبط نمایش داده می‌شود."
              icon={CircleParking}
              fields={["شماره پارکینگ", "محل قرارگیری", "واحد مرتبط"]}
            />
          ) : (
            <PreviewFeatureCard
              title="مشخصات خودروها"
              description="اطلاعات خودرو و پلاک آن در کنار مالک و واحد مرتبط قرار می‌گیرد."
              icon={CarFront}
              fields={["پلاک خودرو", "مشخصات خودرو", "مالک خودرو"]}
            />
          )}
          <PreviewFeatureCard
            title="ارتباط با واحد و ساکن"
            description="جای پارک، خودرو و شخص مرتبط در کنار هم دیده می‌شوند تا پیگیری آن‌ها ساده باشد."
            icon={House}
            fields={["واحد مرتبط", "شخص مرتبط", "جای پارک"]}
          />
        </div>
      </BuildingSectionPreview>
    </div>
  );
}
