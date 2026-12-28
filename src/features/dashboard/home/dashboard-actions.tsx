import { Coins, FileText, ReceiptText } from "lucide-react";
import type { PanelAccess } from "../shell/panel-access";
import type { Destination } from "./manager-overview";

export function DashboardActions({
  access,
  onNavigate,
}: {
  access: PanelAccess;
  onNavigate: (destination: Destination) => void;
}) {
  const actions = [
    {
      title: "ثبت هزینه",
      Icon: ReceiptText,
      enabled: access.expense,
      destination: "expense" as const,
      tone: "text-amber-700",
    },
    {
      title: "ثبت دریافت",
      Icon: Coins,
      enabled: access.income,
      destination: "income" as const,
      tone: "text-emerald-700",
    },
    {
      title: "صدور شارژ",
      Icon: FileText,
      enabled: access.charge,
      destination: "charge" as const,
      tone: "text-brand",
    },
  ].filter((action) => action.enabled);
  if (!actions.length) return null;
  return (
    <div className="grid grid-cols-3 gap-2 lg:-mt-[60px] lg:mb-5 lg:flex lg:justify-end">
      {actions.map(({ title, Icon, destination, tone }) => (
        <button
          key={title}
          type="button"
          onClick={() => onNavigate(destination)}
          className="flex min-h-[76px] min-w-0 flex-col items-center justify-center gap-1 rounded-xl border border-slate-200 bg-white px-2 py-2 text-sm! font-bold! text-[#16344e] shadow-sm hover:border-slate-400 lg:min-h-12 lg:flex-row lg:gap-2 lg:px-4"
        >
          <Icon size={22} className={tone} aria-hidden="true" />
          {title}
        </button>
      ))}
    </div>
  );
}
