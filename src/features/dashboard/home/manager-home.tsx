"use client";
import Link from "next/link";
import {
  ArrowLeft,
  Building2,
  ListChecks,
  CreditCard,
  ReceiptText,
  Rocket,
  Wallet,
} from "lucide-react";
import { routes } from "@/config/routes";
import { useDemo } from "../demo/demo-context";
import { QuickAccess } from "../shared/quick-access";
import { useState } from "react";
import { SetupDialog } from "../setup/setup-dialog";
import { building, formatNumber } from "../demo/demo-data";
import { ManagerSummary, CollectionChart } from "./manager-summary";
import { DebtorList } from "../finance/debtor-list";
import { PageHeading, Panel, MoreLink, SectionHeading, IconTile } from "../shared/ui";
import { TicketStatus } from "../requests/ticket-status";
export function ManagerHome() {
  const [setupOpen, setSetupOpen] = useState(false);
  const { tickets } = useDemo();
  const activeTickets = tickets.filter((ticket) => ticket.status !== "بسته شده");
  return (
    <>
      <PageHeading
        title="سلام، مهندس کاظمی"
        subtitle="نمای کلی ساختمان شما؛ همه‌چیز برای یک روز منظم‌تر."
      />
      <div className="hidden max-[768px]:block">
        <div className="text-white p-[25px] rounded-[14px] [background:linear-gradient(115deg,_var(--brand-deep),_var(--brand))] relative overflow-hidden [&::after]:content-[''] [&::after]:absolute [&::after]:w-[180px] [&::after]:h-[180px] [&::after]:[border:28px_solid_#ffffff05] [&::after]:rounded-[50%] [&::after]:[top:-65px] [&::after]:[left:-40px] [&::after]:[pointer-events:none] [&_>_small]:block [&_>_small]:text-[color:#c4d2e3] [&_>_small]:text-[11px] [&_>_a]:flex [&_>_a]:justify-between [&_>_a]:items-center [&_>_a]:pt-[13px] [&_>_a]:mt-[17px] [&_>_a]:[border-top:1px_solid_#ffffff25] [&_>_a]:text-[color:#e3c88e] [&_>_a]:text-[11px] max-[768px]:p-[21px]">
          <small>جمع موجودی حساب‌های ساختمان</small>
          <div className="text-[clamp(25px,_3vw,_34px)] [font-weight:750] leading-[1.5] mt-2 tracking-[-0.6px] [&_small]:font-normal [&_small]:text-[11px] [&_small]:ms-[7px] [&_small]:text-[color:#b6c8dd] max-[768px]:text-[29px]">
            {formatNumber(building.balance)}
            <small>تومان</small>
          </div>
          <Link href={routes.dashboard("manager", "finance")}>
            مشاهده امور مالی
            <ArrowLeft size={17} aria-hidden="true" />
          </Link>
        </div>
        <div className="grid grid-cols-[repeat(3,_minmax(0,_1fr))] gap-[11px] mt-[13px]">
          {[
            { count: 24, label: "واحد ساختمان", section: "building" },
            { count: 3, label: "واحد بدهکار", section: "finance" },
            { count: activeTickets.length, label: "درخواست باز", section: "tickets" },
          ].map((item) => (
            <Link
              className="bg-surface [border:1px_solid_var(--border)] py-4 px-3 rounded-[11px] text-center [&_strong]:text-[23px] [&_strong]:font-bold [&_strong]:block [&_small]:text-[10px] [&_small]:text-[color:var(--secondary)] [&_small]:block [&_small]:mt-1 max-[360px]:px-2 max-[360px]:[&_small]:text-[9px]"
              key={item.label}
              href={routes.dashboard("manager", item.section as "building" | "finance" | "tickets")}
            >
              <strong>{formatNumber(item.count)}</strong>
              <small>{item.label}</small>
            </Link>
          ))}
        </div>
        <SectionHeading title="دسترسی سریع" />
        <div className="grid grid-cols-[repeat(2,_minmax(0,_1fr))] gap-[11px] max-[360px]:gap-[9px]">
          {[
            {
              title: "صدور شارژ",
              description: "شارژ دوره‌ای و موردی",
              section: "finance",
              hash: "charge-menu",
              icon: ReceiptText,
            },
            {
              title: "دریافت‌ها",
              description: "پرداخت و اعتبار واحدها",
              section: "finance",
              hash: "receipt-menu",
              icon: CreditCard,
            },
            {
              title: "هزینه‌ها",
              description: "هزینه و پرداخت فاکتور",
              section: "finance",
              hash: "expense-menu",
              icon: Wallet,
            },
            {
              title: "واحدها",
              description: "مالک، مستأجر و سکونت",
              section: "building",
              hash: "units-menu",
              icon: Building2,
            },
          ].map((item) => (
            <Link
              key={item.title}
              href={`${routes.dashboard("manager", item.section as "finance" | "building")}#${item.hash}`}
              className="flex items-center gap-[11px] py-[18px] px-[15px] bg-surface [border:1px_solid_var(--border)] rounded-[11px] [&_strong]:text-[12px] [&_strong]:block [&_strong]:text-link [&_small]:text-[10px] [&_small]:block [&_small]:mt-1 [&_small]:text-[color:var(--secondary)] max-[768px]:py-[15px] max-[768px]:px-3 max-[768px]:gap-[9px] max-[768px]:[&_.ui-workspace-iconTile]:w-[33px] max-[768px]:[&_.ui-workspace-iconTile]:h-[33px] max-[768px]:[&_.ui-workspace-iconTile_svg]:w-[18px] max-[768px]:[&_strong]:text-[11px] max-[768px]:[&_small]:text-[9px] max-[360px]:flex-col max-[360px]:items-start"
            >
              <IconTile icon={item.icon} />
              <span>
                <strong>{item.title}</strong>
                <small>{item.description}</small>
              </span>
            </Link>
          ))}
        </div>
        <button
          className="relative flex items-center gap-[11px] text-start py-[15px] px-[13px] min-h-[87px] bg-surface [border:1px_solid_var(--border)] rounded-[11px] [font:inherit] cursor-pointer [transition:border-color_0.2s,_box-shadow_0.2s] [&:hover]:[border-color:#bac9dc] [&:hover]:[box-shadow:0_4px_12px_#142b4407] [&_strong]:block [&_strong]:text-[11px] [&_strong]:[font-weight:650] [&_small]:block [&_small]:mt-[5px] [&_small]:text-[color:var(--secondary)] [&_small]:text-[9px] [&_small]:leading-[1.9] max-[768px]:py-[14px] max-[768px]:px-[10px] max-[768px]:min-h-[85px] max-[768px]:gap-2 max-[768px]:flex-col max-[768px]:items-start max-[768px]:[&_.ui-workspace-iconTile]:w-[33px] max-[768px]:[&_.ui-workspace-iconTile]:h-[33px] max-[768px]:[&_.ui-workspace-iconTile]:rounded-[9px] max-[768px]:[&_.ui-workspace-iconTile_svg]:w-[19px] max-[768px]:[&_strong]:text-[11px] max-[768px]:[&_small]:text-[9px] max-[768px]:[&_small]:leading-[1.8] max-[768px]:[&_small]:mt-[3px] max-[768px]:[&.ui-workspace-setupAction]:[grid-column:1/-1] max-[768px]:[&.ui-workspace-setupAction]:flex-row max-[768px]:[&.ui-workspace-setupAction]:items-center max-[768px]:[&.ui-workspace-setupAction]:min-h-[87px] max-[768px]:[&.ui-workspace-setupAction]:gap-3 max-[768px]:[&.ui-workspace-setupAction]:py-4 max-[768px]:[&.ui-workspace-setupAction]:px-3 ui-workspace-setupAction [background:linear-gradient(110deg,_var(--surface-soft),_var(--surface-soft))] [border:1px_dashed_var(--line)] w-full mt-[13px]"
          onClick={() => setSetupOpen(true)}
        >
          <IconTile icon={Rocket} tone="gold" />
          <span>
            <strong>راه‌اندازی سریع ساختمان</strong>
            <small>پیش‌نمایش فایل اکسل و CSV</small>
          </span>
        </button>
        <SectionHeading
          title="آخرین درخواست‌ها"
          action={<MoreLink href={routes.dashboard("manager", "tickets")}>همه درخواست‌ها</MoreLink>}
        />
        <div className="bg-surface [border:1px_solid_var(--border)] rounded-[13px] overflow-hidden [&_>_.ui-workspace-row]:px-[17px]">
          {activeTickets.slice(0, 3).map((ticket) => (
            <Link
              key={ticket.id}
              href={`${routes.dashboard("manager", "tickets")}#ticket-${ticket.id}`}
              className="ui-workspace-row flex justify-between items-center gap-3 py-[15px] px-0 [border-bottom:1px_solid_var(--line)] [&:last-child]:[border-bottom:0] [&_strong]:text-[12px] [&_strong]:font-semibold [&_p]:block [&_p]:text-[10px] [&_p]:text-[color:var(--secondary)] [&_p]:mt-[3px] [&_small]:block [&_small]:text-[10px] [&_small]:text-[color:var(--secondary)] [&_small]:mt-[3px]"
            >
              <div>
                <strong>{ticket.title}</strong>
                <small>{ticket.date}</small>
              </div>
              <TicketStatus ticket={ticket} />
            </Link>
          ))}
        </div>
      </div>
      <div className="max-[768px]:hidden">
        <QuickAccess />
        <ManagerSummary
          openTickets={activeTickets.length}
          urgentTickets={activeTickets.filter((ticket) => ticket.urgent).length}
        />
        <div className="grid grid-cols-[1.2fr_1.1fr_0.85fr] gap-[18px] [align-items:start] max-[1280px]:grid-cols-[repeat(2,_minmax(0,_1fr))] max-[1280px]:[&_>_:last-child]:[grid-column:1/-1] max-[1280px]:[&_>_:last-child_.ui-workspace-panelBody]:grid max-[1280px]:[&_>_:last-child_.ui-workspace-panelBody]:grid-cols-[1fr_1fr] max-[1280px]:[&_>_:last-child_.ui-workspace-panelBody]:items-center max-[1280px]:[&_>_:last-child_.ui-workspace-panelBody]:gap-y-0 max-[1280px]:[&_>_:last-child_.ui-workspace-panelBody]:gap-x-[30px] max-[1280px]:[&_>_:last-child_.ui-workspace-donutWrap]:[grid-row:span_2] max-[1024px]:grid-cols-[1fr] max-[768px]:grid-cols-[1fr] max-[768px]:gap-[15px] max-[768px]:[&_>_:last-child]:[grid-column:auto] max-[768px]:[&_>_:last-child_.ui-workspace-panelBody]:block">
          <Panel
            title="درخواست‌ها و تیکت‌های فعال"
            icon={ListChecks}
            action={<MoreLink href={routes.dashboard("manager", "tickets")} />}
          >
            {activeTickets.slice(0, 5).map((ticket) => (
              <Link
                href={`${routes.dashboard("manager", "tickets")}#ticket-${ticket.id}`}
                key={ticket.id}
                className="flex items-center gap-[9px] min-h-[75px] py-[14px] [border-bottom:1px_solid_var(--line)] [&:last-child]:[border-bottom:0]"
              >
                <span
                  className="w-[6px] h-[6px] rounded-[50%] [background:#c6a05a] shrink-0 [&[data-urgent=true]]:[background:#d96065] [&[data-urgent=true]]:[box-shadow:0_0_0_3px_#faebec]"
                  data-urgent={ticket.urgent}
                />
                <div className="min-w-0 flex-1 [&_strong]:text-[11px] [&_strong]:[font-weight:550] [&_strong]:block [&_strong]:leading-[1.9] [&_small]:block [&_small]:text-muted [&_small]:text-[9px] [&_small]:mt-1">
                  <strong>{ticket.title}</strong>
                  <small>
                    {ticket.author} · {ticket.date}
                  </small>
                </div>
                <TicketStatus ticket={ticket} />
              </Link>
            ))}
          </Panel>
          <Panel
            title="بدهکاران شارژ"
            icon={CreditCard}
            action={
              <MoreLink href={`${routes.dashboard("manager", "finance")}#debtors`}>
                همه بدهکاران
              </MoreLink>
            }
          >
            <DebtorList />
          </Panel>
          <CollectionChart />
        </div>
      </div>
      {setupOpen && <SetupDialog onClose={() => setSetupOpen(false)} />}
    </>
  );
}
