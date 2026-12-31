"use client";
import type { PanelAccess } from "../shell/panel-access";
import { useState, type ReactNode } from "react";
import { ArrowLeft, Building2, FileSpreadsheet, Megaphone } from "lucide-react";
import { building, formatNumber as fa } from "../demo/demo-data";
import type { Movement } from "../finance/trial-ledger";
import { Modal } from "../shared/modal";
import { SetupDialog } from "../setup/setup-dialog";
export type PanelTicket = {
  title: string;
  done: boolean;
  urgent?: boolean;
  status?: string;
  unit?: number;
};
export type Destination =
  "expense" | "income" | "charge" | "building" | "notice" | "tickets" | "debtors" | "finance";
const surface =
  "min-w-0 rounded-2xl border border-line/90 bg-surface shadow-[0_3px_10px_#0c294408]";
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
  contextCode,
  buildingStats,
  setup,
  requests,
  dashboard,
  financeSummary,
  entries,
  access,
  finance,
  units,
  go,
  latest,
}: {
  contextCode?: string;
  buildingStats?: ReactNode;
  setup?: ReactNode;
  requests?: ReactNode;
  dashboard?: ReactNode;
  financeSummary?: ReactNode;
  entries: Movement[];
  access: PanelAccess;
  finance: boolean;
  units: boolean;
  go: (to: Destination, index?: number) => void;
  latest?: string;
}) {
  const [dialog, setDialog] = useState<"setup" | "occupancy" | null>(null);
  const actions = [
    ...(units
      ? [
          {
            title: "اطلاعیه جدید",
            icon: Megaphone,
            allowed: true,
            color: "bg-info-soft text-link",
            run: () => go("notice"),
          },
        ]
      : []),
  ];
  return (
    <>
      {dashboard && setup}
      {dashboard ? (
        dashboard
      ) : (
        <div className="grid grid-cols-[minmax(0,_1fr)] gap-5 items-stretch min-[1024px]:grid-cols-[minmax(0,_1.5fr)_minmax(0,_1fr)] max-[480px]:gap-4">
          {(finance || units) && (
            <section
              aria-label={finance ? "وضعیت مالی ساختمان" : "اطلاعات ساختمان"}
              className="relative flex flex-col min-w-0 overflow-hidden rounded-[22px] [background:linear-gradient(120deg,_#1d4b6a,_#0b2744)] text-white"
            >
              {finance ? (
                <button
                  type="button"
                  className="relative flex flex-1 items-center min-h-[260px] w-full p-7 text-start [&:focus-visible]:[outline:3px_solid_var(--line)] [&:focus-visible]:[outline-offset:-5px] max-[480px]:min-h-[240px] max-[480px]:p-5"
                  onClick={() => go("finance")}
                >
                  <BalconySkyline />
                  {financeSummary || (
                    <span className="relative py-4">گزارش مالی برای این حساب فعال نیست.</span>
                  )}
                </button>
              ) : (
                <button
                  className="relative flex min-h-28 flex-1 flex-col items-start justify-center overflow-hidden px-4 py-3 text-start sm:min-h-40 sm:px-7"
                  onClick={() => go("building")}
                >
                  <BalconySkyline />
                  <span className="relative flex items-center gap-2 text-xs text-slate-100 sm:text-sm">
                    <Building2 size={17} />
                    اطلاعات ساختمان
                    <ArrowLeft size={15} />
                  </span>
                  <strong className="relative mt-1 max-w-[65%] text-xl leading-relaxed tabular-nums [overflow-wrap:anywhere] sm:text-3xl">
                    {fa(building.units)}{" "}
                    <span className="text-xs font-medium sm:text-sm">واحد</span>
                  </strong>
                  <span className="relative mt-1 max-w-[63%] text-[11px] text-blue-100 sm:text-xs">
                    مشاهدهٔ واحدها و اطلاعیه‌ها
                  </span>
                </button>
              )}
              {actions.length > 0 && (
                <div className="m-2 mt-0 flex gap-1 rounded-2xl border border-white/15 bg-[#071c32]/45 p-1 sm:m-3 sm:mt-0">
                  {actions.map((a) => (
                    <button
                      key={a.title}
                      disabled={!a.allowed}
                      onClick={a.run}
                      className="disabled:opacity-50 disabled:cursor-not-allowed! flex min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-xl py-2 font-semibold! transition hover:bg-soft/30 active:bg-soft/40 xl:flex-row xl:gap-2"
                    >
                      <span className={"rounded-xl p-1.5 " + a.color}>
                        <a.icon size={17} />
                      </span>
                      {a.title}
                    </button>
                  ))}
                </div>
              )}
            </section>
          )}
          {setup}
        </div>
      )}
      {!dashboard && buildingStats && <div className="min-w-0">{buildingStats}</div>}
      {requests}
      {units && !dashboard && (
        <div className="order-4 flex min-w-0 flex-wrap items-center justify-between gap-2 text-xs">
          <button
            className="max-w-full truncate rounded-lg px-2 py-3 text-link hover:underline"
            onClick={() => go("building")}
          >
            آخرین اطلاعیه · {latest}
          </button>
          <button
            className="flex min-h-11 items-center gap-1 rounded-xl border border-line bg-surface px-3 hover:border-brand disabled:cursor-not-allowed! disabled:opacity-50"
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
              <span className={e.delta > 0 ? "text-success" : "text-danger"}>
                {fa(e.delta)} تومان
              </span>
            </button>
          ))}
        </section>
      )}
      {access.importUnits && dialog === "setup" && (
        <SetupDialog
          canImport={access.importUnits}
          contextCode={contextCode}
          onClose={() => setDialog(null)}
        />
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
    </>
  );
}
