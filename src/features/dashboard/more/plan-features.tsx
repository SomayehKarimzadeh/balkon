"use client";
import { useRouter } from "next/navigation";
import { useId, useState, useTransition } from "react";
import { CheckCircle2, ChevronDown, LockKeyhole, Layers3, RefreshCw } from "lucide-react";
import { catalog, type PanelAccess } from "../shell/panel-access";
import type { SelectedContext } from "@/types/building-context";
import { displayDate } from "@/lib/display-date";
export function PlanFeatures({ data, access }: { data: SelectedContext; access: PanelAccess }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [expanded, setExpanded] = useState(false);
  const listId = useId();
  const expiry = data.subscription?.expiresAt;
  const features = catalog.filter(([id]) => data.features?.[id]);
  const activeCount = features.filter(([id]) => access.allowed(id)).length;
  const featureRow = ([id, label]: (typeof features)[number]) => {
    const enabled = access.allowed(id);
    const required = access.required(id);
    return (
      <li
        key={id}
        className="flex flex-wrap items-center justify-between gap-3 min-w-0 min-h-[66px] py-[14px] px-0 [border-bottom:1px_solid_#edf1f6] [&:last-child]:[border-bottom:0]"
      >
        <span className="text-[16px] leading-[1.8]">{label}</span>
        <span
          className="inline-flex items-center gap-[6px] rounded-[8px] py-1 px-[9px] text-[14px] text-[color:#52667b] [background:#eef2f6] whitespace-nowrap [&[data-active=true]]:text-[color:#146b51] [&[data-active=true]]:[background:#eaf7f0]"
          data-active={enabled}
        >
          {enabled ? (
            <CheckCircle2 size={16} aria-hidden="true" />
          ) : (
            <LockKeyhole size={15} aria-hidden="true" />
          )}
          {enabled
            ? "فعال"
            : required && required !== "پایه" && required !== access.planName
              ? "نیازمند طرح " + required
              : "غیرفعال"}
        </span>
      </li>
    );
  };
  return (
    <div className="grid gap-5 min-w-0 [&_button:focus-visible]:[outline:3px_solid_#285e99] [&_button:focus-visible]:[outline-offset:3px]">
      <section
        className="min-w-0 [border:1px_solid_#dce5ef] rounded-[20px] bg-white p-6 text-[color:#193c5b] max-[480px]:py-[18px] max-[480px]:px-4 max-[480px]:rounded-[16px] [background:linear-gradient(120deg,_#fff,_#f3f7fc)]"
        aria-label="وضعیت اشتراک"
      >
        <div className="flex items-center gap-3">
          <span className="grid place-items-center w-[48px] h-[48px] shrink-0 [border:1px_solid_#e6d9bb] rounded-[14px] text-[color:#8d6320] [background:#fff6e5]">
            <Layers3 size={25} aria-hidden="true" />
          </span>
          <div>
            <span className="text-[color:#52667b] text-[14px]">اشتراک ساختمان</span>
            <h2 className="font-bold">طرح {access.planName}</h2>
          </div>
        </div>
        <p className="mt-4 text-[color:#4b5e73] text-[15px] leading-[1.9]">
          امکانات قابل استفاده با توجه به طرح ساختمان و نقش شما مشخص می‌شوند.
        </p>
        <div className="flex flex-wrap items-center justify-between gap-3 [border-block:1px_solid_#e1e8f0] [margin:20px_0_16px] py-[14px] px-0 text-[14px]">
          <span
            className="inline-flex items-center gap-[6px] rounded-[8px] py-1 px-[9px] text-[14px] text-[color:#52667b] [background:#eef2f6] whitespace-nowrap [&[data-active=true]]:text-[color:#146b51] [&[data-active=true]]:[background:#eaf7f0]"
            data-active={access.active}
          >
            {access.active ? (
              <CheckCircle2 size={16} aria-hidden="true" />
            ) : (
              <Layers3 size={16} aria-hidden="true" />
            )}
            {access.active ? "اشتراک فعال" : "طرح پایه"}
          </span>
          {access.active && expiry && (
            <span>
              پایان اشتراک: <time dateTime={expiry}>{displayDate(expiry)}</time>
            </span>
          )}
        </div>
        <button
          type="button"
          className="inline-flex items-center justify-center gap-2 min-h-[48px] py-[10px] px-4 [border:1px_solid_#b8c8db] rounded-[12px] bg-white text-[color:#193c5b] text-[15px] font-semibold cursor-pointer [&:hover]:[background:#edf4ff] [&:disabled]:opacity-[0.6] [&:disabled]:cursor-wait max-[480px]:w-full"
          disabled={pending}
          aria-busy={pending}
          onClick={() => start(() => router.refresh())}
        >
          <RefreshCw
            size={17}
            className={pending ? "animate-spin" : undefined}
            aria-hidden="true"
          />
          {pending ? "در حال به‌روزرسانی…" : "به‌روزرسانی وضعیت اشتراک"}
        </button>
      </section>
      <section
        className="min-w-0 [border:1px_solid_#dce5ef] rounded-[20px] bg-white p-6 text-[color:#193c5b] max-[480px]:py-[18px] max-[480px]:px-4 max-[480px]:rounded-[16px]"
        aria-label="امکانات ساختمان"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 [&_span]:text-[color:#52667b] [&_span]:text-[14px]">
          <h2 className="font-bold">امکانات ساختمان</h2>
          <span>
            {activeCount.toLocaleString("fa-IR")} امکان فعال از{" "}
            {features.length.toLocaleString("fa-IR")}
          </span>
        </div>
        <p className="mt-4 text-[color:#4b5e73] text-[15px] leading-[1.9]">
          وضعیت دسترسی شما به هر امکان در مقابل آن نوشته شده است.
        </p>
        <ul className="mt-4 p-0 list-none">{features.slice(0, 6).map(featureRow)}</ul>
        {features.length > 6 && (
          <>
            <ul className="mt-4 p-0 list-none" id={listId} hidden={!expanded}>
              {features.slice(6).map(featureRow)}
            </ul>
            <button
              type="button"
              className="flex items-center justify-center gap-2 w-full mt-3 min-h-[48px] [border:1px_solid_#c8d6e5] rounded-[12px] [background:#f7faff] text-[color:#193c5b] text-[15px] font-semibold cursor-pointer"
              aria-expanded={expanded}
              aria-controls={listId}
              onClick={() => setExpanded(!expanded)}
            >
              {expanded
                ? "نمایش امکانات کمتر"
                : `\u0645\u0634\u0627\u0647\u062F\u0647 \u0647\u0645\u0647 \u0627\u0645\u06A9\u0627\u0646\u0627\u062A (${features.length.toLocaleString("fa-IR")})`}
              <ChevronDown
                size={18}
                className={expanded ? "rotate-180" : undefined}
                aria-hidden="true"
              />
            </button>
          </>
        )}
        {!features.length && (
          <p className="mt-4 text-[color:#4b5e73] text-[15px] leading-[1.9]">
            هنوز امکانات این ساختمان اعلام نشده است.
          </p>
        )}
      </section>
    </div>
  );
}
