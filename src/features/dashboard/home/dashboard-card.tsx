import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";

type CardTone = "blue" | "green" | "red" | "violet";
export type DashboardDetail = {
  label: string;
  value: string | null;
  unit?: string;
  warning?: boolean;
};
const iconTones: Record<CardTone, string> = {
  blue: "bg-blue-50 text-blue-700",
  green: "bg-emerald-50 text-emerald-700",
  red: "bg-rose-50 text-rose-700",
  violet: "bg-violet-50 text-violet-700",
};
const valueTones: Record<CardTone, string> = {
  blue: "text-[#16344e]",
  green: "text-[#087c6b]",
  red: "text-[#b13e3e]",
  violet: "text-[#5d4698]",
};

export function DashboardCard({
  title,
  label,
  value,
  unit,
  Icon,
  details = [],
  tone = "blue",
  dark = false,
  badge = "نمای کلی",
  className = "",
  children,
  footer,
  note,
}: {
  title: string;
  label: string;
  value: string | null;
  unit?: string;
  Icon: LucideIcon;
  details?: DashboardDetail[];
  tone?: CardTone;
  dark?: boolean;
  badge?: string;
  className?: string;
  children?: ReactNode;
  footer?: ReactNode;
  note?: string;
}) {
  const rows = details.filter((row) => row.value !== null);
  if (value === null && rows.length === 0 && !children) return null;
  return (
    <section
      aria-label={title}
      className={`relative flex min-w-0 flex-col overflow-hidden rounded-[20px] border p-5 transition-shadow ${dark ? "border-[#174a4e] bg-linear-to-bl from-[#153e47] to-[#0d333c] text-white shadow-[0_8px_24px_#153e4710]" : "border-[#dfe7ef] bg-white text-[#16344e] shadow-[0_3px_14px_#17395105]"} ${className}`}
    >
      <header className="mb-5 flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2">
          <span
            className={`grid size-9 shrink-0 place-items-center rounded-xl ${dark ? "bg-white/10 text-[#e7d4a9]" : iconTones[tone]}`}
          >
            <Icon size={20} strokeWidth={1.7} aria-hidden="true" />
          </span>
          <h2 className="text-base! font-bold leading-7!">{title}</h2>
        </div>
        <span
          className={`shrink-0 rounded-lg px-2 py-1 text-[13px] font-medium ${dark || badge === "مالی" ? "bg-[#e2f4ef] text-[#17695f]" : "bg-[#edf0ff] text-[#455798]"}`}
        >
          {badge}
        </span>
      </header>
      {value !== null && (
        <dl className="mb-5">
          <dt className={`mb-2 text-sm! leading-7! ${dark ? "text-[#c1dadb]" : "text-slate-500"}`}>
            {label}
          </dt>
          <dd
            className={`flex min-w-0 flex-wrap items-baseline gap-x-1.5 gap-y-1 text-[clamp(1.4rem,1.9vw,1.875rem)] font-extrabold leading-normal tabular-nums ${dark ? "text-white" : valueTones[tone]}`}
          >
            <bdi className="min-w-0 [overflow-wrap:anywhere]">{value}</bdi>
            {unit && <span className="text-base font-semibold">{unit}</span>}
          </dd>
        </dl>
      )}
      {rows.length > 0 && (
        <dl
          className={`divide-y border-t ${dark ? "divide-white/10 border-white/10" : "divide-slate-100 border-slate-100"}`}
        >
          {rows.map((row) => (
            <div
              key={row.label}
              className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 py-2.5"
            >
              <dt
                className={`min-w-0 text-sm! leading-6! ${dark ? "text-[#c1dadb]" : "text-slate-500"}`}
              >
                {row.label}
              </dt>
              <dd
                className={`min-w-0 text-base font-semibold tabular-nums ${row.warning && !dark ? "text-[#ad3737]" : ""}`}
              >
                <bdi className="[overflow-wrap:anywhere]">{row.value}</bdi>
                {row.unit && <span className="ms-1 text-sm font-normal">{row.unit}</span>}
              </dd>
            </div>
          ))}
        </dl>
      )}
      {children}
      {note && (
        <p className={`mt-3 text-sm leading-7 ${dark ? "text-[#c1dadb]" : "text-slate-500"}`}>
          {note}
        </p>
      )}
      {footer && <div className="mt-auto pt-4">{footer}</div>}
    </section>
  );
}
