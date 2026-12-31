"use client";
import { useState } from "react";
import Link from "next/link";
import { CircleHelp, ReceiptText, Rocket, TrendingUp, Wallet, Zap } from "lucide-react";
import { routes } from "@/config/routes";
import { IconTile } from "./ui";
import { SetupDialog } from "../setup/setup-dialog";
export function QuickAccess() {
  const [setupOpen, setSetupOpen] = useState(false);
  return (
    <section
      className="bg-surface [border:1px_solid_var(--border)] rounded-[14px] p-[18px] mb-5 max-[768px]:py-[15px] max-[768px]:px-3 max-[768px]:mb-[15px]"
      aria-label="دسترسی سریع"
    >
      <div className="flex items-center justify-between gap-[10px] mb-[15px] [&_h2]:flex [&_h2]:gap-[7px] [&_h2]:items-center [&_h2]:text-[13px] [&_h2]:font-bold [&_h2_svg]:text-[color:var(--accent)] [&_p]:text-[10px] [&_p]:text-[color:var(--secondary)] [&_p]:flex [&_p]:items-center [&_p]:gap-[5px] max-[1024px]:[&_p]:hidden max-[768px]:mb-[17px]">
        <h2>
          <Zap size={17} aria-hidden="true" />
          دسترسی سریع
        </h2>
        <p>
          <CircleHelp size={13} aria-hidden="true" />
          برای شروع، اطلاعات ساختمان را از فایل وارد کنید.
        </p>
      </div>
      <div className="grid grid-cols-[1.55fr_repeat(3,_1fr)] gap-3 max-[1280px]:grid-cols-[repeat(2,_minmax(0,_1fr))] max-[768px]:gap-[10px] max-[768px]:[&_>_:last-child]:[grid-column:1/-1] max-[768px]:[&_>_:last-child]:flex-row max-[768px]:[&_>_:last-child]:items-center max-[768px]:[&_>_:last-child]:min-h-[73px] max-[768px]:[&_>_:last-child]:gap-3">
        <button
          className="relative flex items-center gap-[11px] text-start py-[15px] px-[13px] min-h-[87px] bg-surface [border:1px_solid_var(--border)] rounded-[11px] [font:inherit] cursor-pointer [transition:border-color_0.2s,_box-shadow_0.2s] [&:hover]:[border-color:#bac9dc] [&:hover]:[box-shadow:0_4px_12px_#142b4407] [&_strong]:block [&_strong]:text-[11px] [&_strong]:[font-weight:650] [&_small]:block [&_small]:mt-[5px] [&_small]:text-[color:var(--secondary)] [&_small]:text-[9px] [&_small]:leading-[1.9] max-[768px]:py-[14px] max-[768px]:px-[10px] max-[768px]:min-h-[85px] max-[768px]:gap-2 max-[768px]:flex-col max-[768px]:items-start max-[768px]:[&_.ui-workspace-iconTile]:w-[33px] max-[768px]:[&_.ui-workspace-iconTile]:h-[33px] max-[768px]:[&_.ui-workspace-iconTile]:rounded-[9px] max-[768px]:[&_.ui-workspace-iconTile_svg]:w-[19px] max-[768px]:[&_strong]:text-[11px] max-[768px]:[&_small]:text-[9px] max-[768px]:[&_small]:leading-[1.8] max-[768px]:[&_small]:mt-[3px] max-[768px]:[&.ui-workspace-setupAction]:[grid-column:1/-1] max-[768px]:[&.ui-workspace-setupAction]:flex-row max-[768px]:[&.ui-workspace-setupAction]:items-center max-[768px]:[&.ui-workspace-setupAction]:min-h-[87px] max-[768px]:[&.ui-workspace-setupAction]:gap-3 max-[768px]:[&.ui-workspace-setupAction]:py-4 max-[768px]:[&.ui-workspace-setupAction]:px-3 ui-workspace-setupAction [background:linear-gradient(110deg,_var(--surface-soft),_var(--surface-soft))] [border:1px_dashed_var(--line)]"
          onClick={() => setSetupOpen(true)}
        >
          <span className="absolute [top:-9px] [inset-inline-start:12px] text-warning [background:var(--warning-soft)] rounded-[5px] py-[1px] px-[7px] text-[8px]">
            شروع از اینجا
          </span>
          <IconTile icon={Rocket} tone="gold" />
          <span>
            <strong>راه‌اندازی سریع ساختمان</strong>
            <small>بارگذاری اطلاعات از فایل اکسل یا CSV</small>
          </span>
        </button>
        {[
          {
            id: "expense-menu",
            title: "ثبت هزینه جدید",
            text: "هزینه‌های جاری ساختمان",
            icon: Wallet,
            tone: "red",
          },
          {
            id: "income-menu",
            title: "ثبت درآمد جدید",
            text: "درآمدهای متفرقه ساختمان",
            icon: TrendingUp,
            tone: "green",
          },
          {
            id: "charge-menu",
            title: "صدور شارژ",
            text: "شارژ ماهانه و موردی واحدها",
            icon: ReceiptText,
            tone: "blue",
          },
        ].map((item) => (
          <Link
            className="relative flex items-center gap-[11px] text-start py-[15px] px-[13px] min-h-[87px] bg-surface [border:1px_solid_var(--border)] rounded-[11px] [font:inherit] cursor-pointer [transition:border-color_0.2s,_box-shadow_0.2s] [&:hover]:[border-color:#bac9dc] [&:hover]:[box-shadow:0_4px_12px_#142b4407] [&_strong]:block [&_strong]:text-[11px] [&_strong]:[font-weight:650] [&_small]:block [&_small]:mt-[5px] [&_small]:text-[color:var(--secondary)] [&_small]:text-[9px] [&_small]:leading-[1.9] max-[768px]:py-[14px] max-[768px]:px-[10px] max-[768px]:min-h-[85px] max-[768px]:gap-2 max-[768px]:flex-col max-[768px]:items-start max-[768px]:[&_.ui-workspace-iconTile]:w-[33px] max-[768px]:[&_.ui-workspace-iconTile]:h-[33px] max-[768px]:[&_.ui-workspace-iconTile]:rounded-[9px] max-[768px]:[&_.ui-workspace-iconTile_svg]:w-[19px] max-[768px]:[&_strong]:text-[11px] max-[768px]:[&_small]:text-[9px] max-[768px]:[&_small]:leading-[1.8] max-[768px]:[&_small]:mt-[3px] max-[768px]:[&.ui-workspace-setupAction]:[grid-column:1/-1] max-[768px]:[&.ui-workspace-setupAction]:flex-row max-[768px]:[&.ui-workspace-setupAction]:items-center max-[768px]:[&.ui-workspace-setupAction]:min-h-[87px] max-[768px]:[&.ui-workspace-setupAction]:gap-3 max-[768px]:[&.ui-workspace-setupAction]:py-4 max-[768px]:[&.ui-workspace-setupAction]:px-3"
            key={item.id}
            href={`${routes.dashboard("manager", "finance")}#${item.id}`}
          >
            <IconTile icon={item.icon} tone={item.tone as "red" | "green" | "blue"} />
            <span>
              <strong>{item.title}</strong>
              <small>{item.text}</small>
            </span>
          </Link>
        ))}
      </div>
      {setupOpen && <SetupDialog onClose={() => setSetupOpen(false)} />}
    </section>
  );
}
