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
  blue: "bg-info-soft text-link",
  green: "bg-success-soft text-success",
  red: "bg-danger-soft text-danger",
  violet: "bg-violet-soft text-violet",
};
const valueTones: Record<CardTone, string> = {
  blue: "text-ink",
  green: "text-success",
  red: "text-danger",
  violet: "text-ink",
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
  badge,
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
      className={`relative flex min-w-0 flex-col overflow-hidden rounded-2xl border p-4 sm:p-5 ${dark ? "border-[#174a4e] bg-linear-to-bl from-[#153e47] to-[#0d333c] text-white shadow-[0_8px_24px_#153e4710]" : "border-line bg-surface text-ink shadow-[0_3px_14px_#17395105]"} ${className}`}
    >
      <header className="mb-4 flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2">
          <span
            className={`grid size-9 shrink-0 place-items-center rounded-xl ${dark ? "bg-white/10 text-[#e7d4a9]" : iconTones[tone]}`}
          >
            <Icon size={20} strokeWidth={1.7} aria-hidden="true" />
          </span>
          <h2 className="text-base! font-bold leading-7!">{title}</h2>
        </div>
        {badge && (
          <span
            className={`shrink-0 rounded-lg px-2 py-1 text-sm font-medium ${dark || badge === "مالی" ? "bg-soft text-success" : "bg-soft text-muted"}`}
          >
            {badge}
          </span>
        )}
      </header>
      {value !== null && (
        <dl className="mb-4">
          <dt className={`mb-1 text-sm! leading-7! ${dark ? "text-[#c1dadb]" : "text-muted"}`}>
            {label}
          </dt>
          <dd
            className={`flex min-w-0 flex-wrap items-baseline gap-x-1.5 gap-y-1 text-[28px] font-extrabold leading-normal tabular-nums sm:text-[30px] ${dark ? "text-white" : valueTones[tone]}`}
          >
            <bdi className="min-w-0 [overflow-wrap:anywhere]">{value}</bdi>
            {unit && <span className="text-base font-semibold">{unit}</span>}
          </dd>
        </dl>
      )}
      {rows.length > 0 && (
        <dl
          className={`divide-y border-t ${dark ? "divide-white/10 border-white/10" : "divide-line border-line"}`}
        >
          {rows.map((row) => (
            <div
              key={row.label}
              className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 py-2"
            >
              <dt
                className={`min-w-0 text-sm! leading-6! ${dark ? "text-[#c1dadb]" : "text-muted"}`}
              >
                {row.label}
              </dt>
              <dd
                className={`min-w-0 text-base font-semibold tabular-nums ${row.warning && !dark ? "text-danger" : ""}`}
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
        <p className={`mt-3 text-sm leading-7 ${dark ? "text-[#c1dadb]" : "text-muted"}`}>{note}</p>
      )}
      {footer && <div className="mt-auto pt-4">{footer}</div>}
    </section>
  );
}
