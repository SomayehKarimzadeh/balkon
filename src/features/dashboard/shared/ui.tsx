import Link from "next/link";
import { ChevronLeft, type LucideIcon } from "lucide-react";
export type Tone = "blue" | "green" | "red" | "gold" | "purple" | "muted";
const toneClasses: Record<Tone, string> = {
  blue: "[background:var(--surface-soft)] text-muted",
  green: "[background:var(--surface-soft)] text-success",
  red: "[background:var(--surface-soft)] text-danger",
  gold: "[background:var(--warning-soft)] text-warning",
  purple: "[background:var(--surface-soft)] text-violet",
  muted: "[background:var(--surface-soft)] text-muted",
};
export function IconTile({ icon: Icon, tone = "blue" }: { icon: LucideIcon; tone?: Tone }) {
  return (
    <span
      className={`ui-workspace-iconTile [display:inline-grid] place-items-center w-[43px] h-[43px] rounded-[11px] shrink-0 ${toneClasses[tone]}`}
    >
      <Icon size={22} strokeWidth={1.7} aria-hidden="true" />
    </span>
  );
}
export function Pill({ children, tone = "blue" }: { children: React.ReactNode; tone?: Tone }) {
  return (
    <span
      className={`ui-workspace-pill inline-flex items-center py-[3px] px-[7px] rounded-[6px] text-[9px] whitespace-nowrap font-medium ${toneClasses[tone]}`}
    >
      {children}
    </span>
  );
}
export function SectionHeading({
  title,
  subtitle,
  action,
}: {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex justify-between items-center gap-3 [margin:24px_0_12px] [&_h2]:text-[14px] [&_h2]:font-bold [&_p]:text-[11px] [&_p]:text-[color:var(--secondary)] [&_p]:mt-[3px]">
      <div>
        <h2>{title}</h2>
        {subtitle && <p>{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}
export function PageHeading({
  title,
  subtitle,
  action,
}: {
  title: string;
  subtitle: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex justify-between items-center gap-4 mb-[22px] [&_h1]:text-[clamp(20px,_2vw,_26px)] [&_h1]:[font-weight:750] [&_h1]:tracking-[-0.5px] [&_h1]:leading-[1.8] [&_p]:text-[color:var(--secondary)] [&_p]:text-[11px] [&_p]:mt-[3px] max-[768px]:mb-5 max-[768px]:items-start max-[768px]:[&_h1]:text-[21px] max-[768px]:[&_p]:text-[11px] max-[768px]:[&_p]:max-w-[270px] max-[768px]:[&_.ui-workspace-primaryButton]:min-w-[40px] max-[768px]:[&_.ui-workspace-primaryButton]:p-[10px] max-[768px]:[&_.ui-workspace-primaryButton_>_span]:hidden">
      <div>
        <h1>{title}</h1>
        <p>{subtitle}</p>
      </div>
      {action}
    </div>
  );
}
export function Panel({
  title,
  icon: Icon,
  action,
  children,
  className = "",
}: {
  title: string;
  icon?: LucideIcon;
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section
      className={`bg-surface [border:1px_solid_var(--border)] rounded-[14px] overflow-hidden min-w-0 ${className}`}
    >
      <div className="flex items-center justify-between gap-[10px] py-[17px] px-[18px] [border-bottom:1px_solid_var(--line)] [&_h2]:flex [&_h2]:gap-[7px] [&_h2]:items-center [&_h2]:text-[12px] [&_h2]:font-bold [&_h2_svg]:text-muted max-[768px]:p-4 max-[768px]:[&_h2]:text-[12px]">
        <h2>
          {Icon && <Icon size={18} aria-hidden="true" />}
          {title}
        </h2>
        {action}
      </div>
      <div className="ui-workspace-panelBody [padding:0_18px_17px] max-[768px]:px-4">
        {children}
      </div>
    </section>
  );
}
export function MoreLink({
  href,
  children = "مشاهده همه",
}: {
  href: string;
  children?: React.ReactNode;
}) {
  return (
    <Link
      className="inline-flex items-center gap-[3px] whitespace-nowrap text-muted! text-[9px]"
      href={href}
    >
      {children}
      <ChevronLeft size={14} aria-hidden="true" />
    </Link>
  );
}
