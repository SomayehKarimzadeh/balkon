"use client";
import { useState } from "react";
import { ArrowLeft, Check, Copy, MessageSquareText, TrendingUp, Users } from "lucide-react";
import type { PanelAccess } from "./panel-access";
import type { Destination } from "./manager-overview";
import { debtors, formatNumber as fa } from "./demo-data";
import { Modal } from "./modal";
const surface = "min-w-0 rounded-2xl border border-slate-200/90 bg-white shadow-sm";
const heading =
  "flex min-h-13 items-center justify-between gap-2 border-b border-slate-100 px-4 text-sm font-bold";
const link = "flex min-h-11 items-center gap-1 text-sm font-semibold text-brand hover:underline";
const waived = 1;
const billed = 22;
const paid = billed - debtors.length - waived;
const rate = Math.round((paid / billed) * 100);
const breakdown = [
  { label: "پرداخت‌شده", count: paid, color: "#0b9577" },
  { label: "معوق", count: debtors.length, color: "#e35d55" },
  { label: "بخشوده", count: waived, color: "#e8ad46" },
];
const debtList = [...debtors].sort((a, b) => b.amount - a.amount);

export function FinanceCollection({
  access,
  go,
}: {
  access: PanelAccess;
  go: (to: Destination, index?: number) => void;
}) {
  const [dialog, setDialog] = useState<number | null>(null);
  const [copied, setCopied] = useState(false);
  const [manual, setManual] = useState(false);
  const debtor = typeof dialog === "number" ? debtList[dialog] : null;
  const reminder = debtor
    ? "سلام، وقت بخیر. شارژ پرداخت‌نشدهٔ واحد " +
      fa(debtor.unit) +
      " برای " +
      fa(debtor.months) +
      " ماه، " +
      fa(debtor.amount) +
      " تومان است. لطفاً برای تسویه اقدام کنید. اگر پرداخت کرده‌اید، رسید را برای مدیریت بفرستید. سپاسگزاریم."
    : "";
  return (
    <>
      {(access.reports || access.statistics) && (
        <>
          <div className={surface + " overflow-hidden"}>
            {access.statistics && (
              <section id="collection" className="border-b border-slate-100 bg-[#f7fcfa] px-4 py-3">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="flex items-center gap-2">
                    <TrendingUp size={18} className="text-emerald-700" />
                    وصول شارژ ماه
                  </h2>
                  <strong className="text-xl text-emerald-800">{fa(rate)}٪</strong>
                </div>
                <div aria-hidden="true" className="my-3 flex gap-1">
                  {breakdown.map((b) =>
                    Array.from({ length: b.count }, (_, i) => (
                      <span
                        className="h-5 flex-1 rounded-[4px]"
                        key={b.label + i}
                        style={{ backgroundColor: b.color }}
                      />
                    )),
                  )}
                </div>
                <div className="flex flex-wrap justify-between gap-1 text-[11px] sm:text-xs">
                  {breakdown.map((b) => (
                    <span key={b.label} className="flex items-center gap-1">
                      <span className="size-2 rounded-full" style={{ backgroundColor: b.color }} />
                      {b.label} {fa(b.count)}
                    </span>
                  ))}
                </div>
              </section>
            )}
            {access.reports && (
              <section>
                <div className={heading}>
                  <h2 className="flex items-center gap-2">
                    <Users size={18} />
                    بدهکاران شارژ
                  </h2>
                  <button className={link} onClick={() => go("debtors")}>
                    جزئیات
                    <ArrowLeft size={14} />
                  </button>
                </div>
                <div className="divide-y divide-slate-100 px-4">
                  {debtList.map((d, i) => (
                    <div key={d.unit} className="flex items-center gap-2 py-3">
                      <span className="min-w-0 flex-1 text-[13px] font-bold">
                        {d.name}
                        <small className="block font-normal text-muted">
                          واحد {fa(d.unit)} · {fa(d.months)} ماه
                        </small>
                      </span>
                      <span className="text-[13px] font-bold text-rose-700">
                        {fa(d.amount)}
                        <small className="block text-end font-normal text-muted">تومان</small>
                      </span>
                      <button
                        className="grid size-11 shrink-0 place-items-center rounded-xl bg-slate-100 text-brand hover:bg-blue-100"
                        aria-label={"یادآوری واحد " + fa(d.unit)}
                        onClick={() => {
                          setCopied(false);
                          setManual(false);
                          setDialog(i);
                        }}
                      >
                        <MessageSquareText size={18} />
                      </button>
                    </div>
                  ))}
                </div>
                <p className="px-4 pb-3 text-xs leading-6 text-muted">
                  با دکمهٔ پیام، متن یادآوری را آماده کنید.
                </p>
              </section>
            )}
          </div>
        </>
      )}
      {access.reports && debtor && (
        <Modal
          title="پیش‌نویس یادآوری"
          description="آزمایشی · پیامکی ارسال نمی‌شود"
          onClose={() => setDialog(null)}
        >
          <div className="p-5">
            <p className="select-text rounded-xl bg-slate-50 p-4 text-sm leading-8">{reminder}</p>
            <button
              className="mt-4 flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-brand text-white"
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(reminder);
                  setCopied(true);
                } catch {
                  setManual(true);
                }
              }}
            >
              {copied ? <Check size={18} /> : <Copy size={18} />}
              {copied ? "متن کپی شد" : manual ? "متن بالا را انتخاب و کپی کنید" : "کپی متن یادآوری"}
            </button>
          </div>
        </Modal>
      )}
    </>
  );
}
