"use client";
import type { PanelAccess } from "./panel-access";
import { useState } from "react";
import {
  ArrowDownLeft,
  ArrowUpRight,
  ArrowLeft,
  Building2,
  Check,
  ClipboardList,
  Copy,
  FileSpreadsheet,
  House,
  MessageSquareText,
  Megaphone,
  ReceiptText,
  Wallet,
  Users,
  TrendingUp,
  LifeBuoy,
} from "lucide-react";
import { building, debtors, formatNumber as fa } from "./demo-data";
import type { Movement } from "./trial-ledger";
import { ChargePreview } from "./trial-ledger";
import { Modal } from "./modal";
import { SetupDialog } from "./setup-dialog";

export type PanelTicket = {
  title: string;
  done: boolean;
  urgent?: boolean;
  status?: string;
  unit?: number;
};
export type Destination =
  "expense" | "income" | "building" | "notice" | "tickets" | "debtors" | "finance";
const surface =
  "min-w-0 rounded-2xl border border-slate-200/90 bg-white shadow-[0_3px_10px_#0c294408]";
const heading =
  "flex min-h-13 items-center justify-between gap-2 border-b border-slate-100 px-4 text-sm font-bold";
const link = "flex min-h-11 items-center gap-1 text-xs! font-semibold! text-brand hover:underline";
const outstanding = debtors.reduce((sum, d) => sum + d.amount, 0);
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

function BalconySkyline() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 320 158"
      className="pointer-events-none absolute bottom-0 left-0 h-full w-[46%] max-w-96"
      preserveAspectRatio="xMinYMax meet"
    >
      <circle cx="161" cy="67" r="52" fill="#efc787" opacity=".07" />
      <circle cx="161" cy="67" r="36" fill="#efc787" opacity=".13" />
      <circle cx="161" cy="67" r="24" fill="#ffda99" />
      <path
        d="M0 115H28V80H54V100H87V64H115V90H153V119H172V78H212V114H230V99H258V142H290V158H0Z"
        fill="#356381"
      />
      {[
        [28, 31, 76, 5],
        [122, 91, 58, 3],
        [198, 106, 42, 2],
      ].map(([x, y, w, stories]) => (
        <g key={x} transform={"translate(" + x + " " + y + ")"}>
          <path d={"M0 0L" + w + " 9V150H0Z"} fill="#102f4c" stroke="#6995ab" strokeWidth=".8" />
          <path d="M0 0L-23 9V150H0Z" fill="#1e4663" />
          {Array.from({ length: stories }, (_, i) => (
            <g key={i} transform={"translate(0 " + i * 26 + ")"}>
              <path
                d={"M8 7l" + (w - 16) + " 6v14L8 21Z"}
                fill={i % 3 === 0 ? "#f5c381" : "#517391"}
              />
              <path d="M19 8v16M30 9v16M41 10v16" stroke="#153650" strokeWidth="2" />
              <path
                d={"M-6 15l" + (w + 12) + " 9v8l-" + (w + 12) + " -9Z"}
                fill="#224965"
                stroke="#91b4c3"
                strokeWidth=".8"
              />
              <path
                d={"M-6 23l" + (w + 12) + " 9"}
                stroke={i === 2 ? "#edb955" : "#d6e7ea"}
                strokeWidth="3"
              />
            </g>
          ))}
        </g>
      ))}
      <path d="M0 151Q88 144 195 153T320 154V158H0" fill="#0d2944" />
      <path
        d="M211 31q6 -1 9 4q2 -5 9 -5M230 46q4 0 6 3q2 -4 6 -4"
        fill="none"
        stroke="#aec9d9"
        strokeWidth="1.5"
      />
    </svg>
  );
}
export function ManagerOverview({
  money,
  entries,
  tickets,
  access,
  finance,
  units,
  support,
  go,
  latest,
}: {
  money: number;
  entries: Movement[];
  tickets: PanelTicket[];
  access: PanelAccess;
  finance: boolean;
  units: boolean;
  support: boolean;
  go: (to: Destination, index?: number) => void;
  latest?: string;
}) {
  const [dialog, setDialog] = useState<"setup" | "charge" | "occupancy" | number | null>(null);
  const [onlyUrgent, setOnlyUrgent] = useState(false);
  const [copied, setCopied] = useState(false);
  const [manual, setManual] = useState(false);
  const open = tickets
    .map((t, index) => ({ ...t, index }))
    .filter((t) => !t.done)
    .sort((a, b) => Number(!!b.urgent) - Number(!!a.urgent));
  const urgent = open.filter((t) => t.urgent).length;
  const visibleTickets = onlyUrgent ? open.filter((t) => t.urgent) : open;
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
  const actions = [
    ...(finance
      ? [
          {
            title: "ثبت هزینه",
            icon: ArrowUpRight,
            allowed: access.expense,
            color: "bg-rose-50 text-rose-700",
            run: () => go("expense"),
          },
          {
            title: "ثبت دریافت",
            icon: ArrowDownLeft,
            allowed: access.income,
            color: "bg-emerald-50 text-emerald-700",
            run: () => go("income"),
          },
          {
            title: "محاسبه شارژ",
            icon: ReceiptText,
            allowed: access.charge,
            color: "bg-amber-50 text-amber-800",
            run: () => setDialog("charge"),
          },
        ]
      : []),
    ...(units
      ? [
          {
            title: "اطلاعیه جدید",
            icon: Megaphone,
            allowed: true,
            color: "bg-blue-50 text-blue-700",
            run: () => go("notice"),
          },
        ]
      : []),
  ];
  const priorities = [
    ...(support
      ? [
          {
            label: urgent
              ? fa(urgent) + " مورد فوری"
              : open.length
                ? fa(open.length) + " درخواست باز"
                : "همهٔ درخواست‌ها رسیدگی شدند",
            detail: open[0]
              ? open[0].title + (open[0].unit ? " · واحد " + fa(open[0].unit) : "")
              : "درخواست تازه‌ای ندارید",
            icon: LifeBuoy,
            color: urgent ? "bg-rose-50 text-rose-700" : "bg-emerald-50 text-emerald-700",
            run: () => go("tickets", open[0]?.index),
          },
        ]
      : []),
    ...(access.reports
      ? [
          {
            label: fa(debtors.length) + " واحد بدهکار",
            detail: fa(outstanding) + " تومان ماندهٔ پرداخت",
            icon: Users,
            color: "bg-amber-50 text-amber-800",
            run: () => go("debtors"),
          },
        ]
      : []),
    ...(units && access.unitDetails
      ? [
          {
            label: fa(building.units - building.occupied) + " واحد خالی",
            detail:
              fa(building.occupied) +
              " واحد دارای ساکن · " +
              fa(Math.round((building.occupied / building.units) * 100)) +
              "٪ اشغال",
            icon: House,
            color: "bg-blue-50 text-blue-800",
            run: () => setDialog("occupancy"),
          },
        ]
      : []),
  ];
  return (
    <>
      <div className={"grid min-w-0 gap-3 " + (actions.length ? "lg:grid-cols-[1.4fr_1fr]" : "")}>
        {actions.length > 0 && (
          <section
            aria-label="دسترسی سریع"
            className="flex min-w-0 flex-col overflow-hidden rounded-3xl bg-linear-to-bl from-[#0a2440] via-[#103656] to-[#275778] text-white shadow-sm"
          >
            <button
              className="relative flex min-h-28 flex-1 flex-col items-start justify-center overflow-hidden px-4 py-3 text-start sm:min-h-40 sm:px-7"
              onClick={() => go(finance ? "finance" : "building")}
            >
              <BalconySkyline />
              <span className="relative flex items-center gap-2 text-xs text-slate-100 sm:text-sm">
                {finance ? (
                  <Wallet size={17} className="text-amber-300" />
                ) : (
                  <Building2 size={17} />
                )}
                {finance ? "موجودی صندوق" : "اطلاعات ساختمان"}
                <ArrowLeft size={15} />
              </span>
              <strong className="relative mt-1 max-w-[65%] text-xl leading-relaxed tabular-nums [overflow-wrap:anywhere] sm:text-3xl">
                {finance ? fa(money) : fa(building.units)}{" "}
                <span className="text-xs font-medium sm:text-sm">{finance ? "تومان" : "واحد"}</span>
              </strong>
              <span className="relative mt-1 max-w-[63%] text-[11px] text-blue-100 sm:text-xs">
                {finance
                  ? entries.length
                    ? fa(entries.length) + " تراکنش آزمایشی"
                    : "بانک " + fa(building.bank) + " · نقد " + fa(building.cash)
                  : "مشاهدهٔ واحدها و اطلاعیه‌ها"}
              </span>
            </button>
            <div className="m-2 mt-0 flex gap-1 rounded-2xl border border-white/15 bg-[#071c32]/45 p-1 sm:m-3 sm:mt-0">
              {actions.map((a) => (
                <button
                  key={a.title}
                  disabled={!a.allowed}
                  onClick={a.run}
                  className="disabled:opacity-50 disabled:cursor-not-allowed! flex min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-xl py-1.5 text-[11px]! font-semibold! transition hover:bg-white/15 active:bg-white/25 sm:py-2 sm:text-sm! xl:flex-row xl:gap-2"
                >
                  <span className={"rounded-xl p-1.5 " + a.color}>
                    <a.icon size={17} />
                  </span>
                  {a.title}
                </button>
              ))}
            </div>
          </section>
        )}
        <section className={surface + " flex flex-col justify-center px-3 py-1 sm:px-5"}>
          <h2 className="flex items-center justify-between gap-2 pt-2 pb-1">
            پیگیری‌های امروز
            <span className="text-[11px] font-normal text-muted">به‌ترتیب اولویت</span>
          </h2>
          <div className="divide-y divide-slate-100">
            {priorities.map((p) => (
              <button
                key={p.label}
                className="group flex min-h-13 w-full items-center gap-3 py-1 text-start sm:min-h-16"
                onClick={p.run}
              >
                <span className={"grid size-9 shrink-0 place-items-center rounded-xl " + p.color}>
                  <p.icon size={18} />
                </span>
                <span className="min-w-0 flex-1">
                  <strong className="block text-[13px] group-hover:text-blue-700 sm:text-sm">
                    {p.label}
                  </strong>
                  <span className="block truncate text-xs text-muted">{p.detail}</span>
                </span>
                <ArrowLeft
                  size={16}
                  className="shrink-0 text-muted transition group-hover:-translate-x-1"
                />
              </button>
            ))}
          </div>
        </section>
      </div>
      <div
        className={
          "order-3 grid grid-cols-1 items-start gap-3 " +
          (support && finance ? "lg:grid-cols-[1.4fr_1fr]" : "")
        }
      >
        {support && (
          <section className={surface}>
            <div className={heading}>
              <h2 className="flex items-center gap-2">
                <ClipboardList size={18} />
                درخواست‌های فعال
              </h2>
              <button className={link} onClick={() => go("tickets")}>
                همه درخواست‌ها
                <ArrowLeft size={14} />
              </button>
            </div>
            <div className="flex items-center gap-2 px-4 pt-2">
              {[false, true].map((flag) => (
                <button
                  key={String(flag)}
                  aria-pressed={flag === onlyUrgent}
                  onClick={() => setOnlyUrgent(flag)}
                  className="min-h-10 rounded-xl px-3 text-xs! font-semibold! text-muted aria-pressed:bg-brand aria-pressed:text-white"
                >
                  {flag ? "فوری" : "همه"} · {fa(flag ? urgent : open.length)}
                </button>
              ))}
            </div>
            <div className="divide-y divide-slate-100 px-4">
              {!visibleTickets.length && (
                <p className="py-6 text-sm text-muted">
                  {onlyUrgent ? "درخواست فوری ندارید." : "همهٔ درخواست‌ها رسیدگی شده‌اند."}
                </p>
              )}
              {visibleTickets.slice(0, 5).map((t, i) => (
                <button
                  key={t.index}
                  onClick={() => go("tickets", t.index)}
                  className={
                    (i >= 3 ? "hidden sm:flex" : "flex") +
                    " min-h-14 w-full items-center gap-2 py-2 text-start hover:text-blue-700"
                  }
                >
                  <span
                    className={
                      "size-2 shrink-0 rounded-full " + (t.urgent ? "bg-rose-500" : "bg-slate-300")
                    }
                  />
                  <span className="min-w-0 flex-1 truncate text-[13px] font-semibold">
                    {t.title}
                    {t.unit && (
                      <small className="block font-normal text-muted">واحد {fa(t.unit)}</small>
                    )}
                  </span>
                  <span
                    className={
                      "rounded-full px-2 py-1 text-[11px] " +
                      (t.urgent ? "bg-rose-50 text-rose-700" : "bg-sky-50 text-sky-800")
                    }
                  >
                    {t.urgent ? "فوری" : t.status || "باز"}
                  </span>
                </button>
              ))}
            </div>
          </section>
        )}
        {finance && (access.reports || access.statistics) && (
          <>
            <div className={surface + " overflow-hidden"}>
              {access.statistics && (
                <section
                  id="collection"
                  className="border-b border-slate-100 bg-[#f7fcfa] px-4 py-3"
                >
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
                        <span
                          className="size-2 rounded-full"
                          style={{ backgroundColor: b.color }}
                        />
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
      </div>
      {units && (
        <div className="order-4 flex min-w-0 flex-wrap items-center justify-between gap-2 text-xs">
          <button
            className="max-w-full truncate rounded-lg px-2 py-3 text-brand hover:underline"
            onClick={() => go("building")}
          >
            آخرین اطلاعیه · {latest}
          </button>
          <button
            className="flex min-h-11 items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 hover:border-brand disabled:cursor-not-allowed! disabled:opacity-50"
            disabled={!access.importUnits}
            onClick={() => setDialog("setup")}
          >
            <FileSpreadsheet size={16} />
            ورود اطلاعات واحدها
          </button>
        </div>
      )}
      {entries.length > 0 && access.reports && (
        <section className={surface + " order-5 p-4"}>
          <h2 className="mb-2 text-sm font-bold">آخرین تراکنش‌ها</h2>
          {entries.slice(0, 3).map((e, i) => (
            <button
              className="flex min-h-11 w-full items-center justify-between gap-2 text-sm!"
              key={i}
              onClick={() => go("finance")}
            >
              <span className="truncate">{e.title}</span>
              <span className={e.delta > 0 ? "text-emerald-700" : "text-rose-700"}>
                {fa(e.delta)} تومان
              </span>
            </button>
          ))}
        </section>
      )}
      {access.importUnits && dialog === "setup" && <SetupDialog onClose={() => setDialog(null)} />}
      {access.charge && dialog === "charge" && (
        <Modal
          title="تقسیم هزینه بین واحدها"
          description="آزمایشی · بدون صدور بدهی واقعی"
          onClose={() => setDialog(null)}
        >
          <div className="px-5 pb-5">
            <ChargePreview advanced={access.advanced} expanded />
          </div>
        </Modal>
      )}
      {access.unitDetails && dialog === "occupancy" && (
        <Modal title="وضعیت سکونت آزمایشی" onClose={() => setDialog(null)}>
          <div className="grid gap-3 p-5">
            <p>مالک ساکن · {fa(building.owners)} واحد</p>
            <p>مستأجر · {fa(building.tenants)} واحد</p>
            <p>خالی · {fa(building.units - building.occupied)} واحد</p>
            <button
              className="flex min-h-11 items-center justify-center gap-2 rounded-xl bg-brand text-white"
              onClick={() => go("building")}
            >
              <Building2 size={18} />
              فهرست واحدها
            </button>
          </div>
        </Modal>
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
