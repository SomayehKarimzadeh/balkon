"use client";
import Link from "next/link";
import { ArrowLeft, Building2, CreditCard, MessageSquareText, Wallet } from "lucide-react";
import { routes } from "@/config/routes";
import { useDemo } from "../demo/demo-context";
import { formatNumber, notices } from "../demo/demo-data";
import { IconTile, PageHeading, SectionHeading, Panel, Pill, MoreLink } from "../shared/ui";
import { TicketStatus } from "../requests/ticket-status";
export function ResidentHome() {
  const { resident, tickets } = useDemo();
  const myTickets = tickets.filter((ticket) => ticket.unit === resident.unit);
  const shortcuts = [
    {
      title: "پرداخت‌های من",
      text: "سوابق پرداخت و رسیدها",
      icon: CreditCard,
      section: "finance",
      hash: "my-payments-menu",
    },
    {
      title: "واحد من",
      text: "مشخصات و امکانات",
      icon: Building2,
      section: "building",
      hash: "my-unit",
    },
    {
      title: "درخواست‌های من",
      text: "ثبت و پیگیری درخواست",
      icon: MessageSquareText,
      section: "tickets",
      hash: "",
    },
    {
      title: "حساب من",
      text: "مانده و گردش حساب",
      icon: Wallet,
      section: "finance",
      hash: "my-statement-menu",
    },
  ] as const;
  return (
    <>
      <PageHeading
        title={`\u0633\u0644\u0627\u0645\u060C ${resident.name}`}
        subtitle={`\u0645\u062C\u062A\u0645\u0639 \u0627\u0644\u0645\u0627\u0633 \u00B7 ${resident.role} \u0648\u0627\u062D\u062F ${formatNumber(resident.unit)}`}
      />
      <div className="[&_>_*]:min-w-0 grid grid-cols-[1.2fr_1fr] gap-5 [align-items:start] max-[1024px]:grid-cols-[1fr]">
        <div>
          <div className="text-white p-[25px] rounded-[14px] [background:linear-gradient(115deg,_var(--brand-deep),_var(--brand))] relative overflow-hidden [&::after]:content-[''] [&::after]:absolute [&::after]:w-[180px] [&::after]:h-[180px] [&::after]:[border:28px_solid_#ffffff05] [&::after]:rounded-[50%] [&::after]:[top:-65px] [&::after]:[left:-40px] [&::after]:[pointer-events:none] [&_>_small]:block [&_>_small]:text-[color:#c4d2e3] [&_>_small]:text-[11px] [&_>_a]:flex [&_>_a]:justify-between [&_>_a]:items-center [&_>_a]:pt-[13px] [&_>_a]:mt-[17px] [&_>_a]:[border-top:1px_solid_#ffffff25] [&_>_a]:text-[color:#e3c88e] [&_>_a]:text-[11px] max-[768px]:p-[21px]">
            <small>مانده بدهی من · واحد {formatNumber(resident.unit)}</small>
            <div className="text-[clamp(25px,_3vw,_34px)] [font-weight:750] leading-[1.5] mt-2 tracking-[-0.6px] [&_small]:font-normal [&_small]:text-[11px] [&_small]:ms-[7px] [&_small]:text-[color:#b6c8dd] max-[768px]:text-[29px]">
              {formatNumber(resident.debt)}
              <small>تومان</small>
            </div>
            <Link href={`${routes.dashboard("resident", "finance")}#my-dues-menu`}>
              جزئیات بدهی و پرداخت‌ها
              <ArrowLeft size={17} aria-hidden="true" />
            </Link>
          </div>
          <div className="bg-surface [border:1px_solid_var(--border)] rounded-[13px] overflow-hidden [&_>_.ui-workspace-row]:px-[17px] mt-[14px]">
            <div className="ui-workspace-row flex justify-between items-center gap-3 py-[15px] px-0 [border-bottom:1px_solid_var(--line)] [&:last-child]:[border-bottom:0] [&_strong]:text-[12px] [&_strong]:font-semibold [&_p]:block [&_p]:text-[10px] [&_p]:text-[color:var(--secondary)] [&_p]:mt-[3px] [&_small]:block [&_small]:text-[10px] [&_small]:text-[color:var(--secondary)] [&_small]:mt-[3px]">
              <div>
                <strong>آخرین شارژ</strong>
                <small>{resident.charge}</small>
              </div>
              <Pill tone="gold">پرداخت نشده</Pill>
            </div>
          </div>
          <SectionHeading title="دسترسی سریع" />
          <div className="grid grid-cols-[repeat(2,_minmax(0,_1fr))] gap-[11px] max-[360px]:gap-[9px]">
            {shortcuts.map((item) => (
              <Link
                key={item.title}
                href={`${routes.dashboard("resident", item.section)}${item.hash ? `#${item.hash}` : ""}`}
                className="flex items-center gap-[11px] py-[18px] px-[15px] bg-surface [border:1px_solid_var(--border)] rounded-[11px] [&_strong]:text-[12px] [&_strong]:block [&_strong]:text-link [&_small]:text-[10px] [&_small]:block [&_small]:mt-1 [&_small]:text-[color:var(--secondary)] max-[768px]:py-[15px] max-[768px]:px-3 max-[768px]:gap-[9px] max-[768px]:[&_.ui-workspace-iconTile]:w-[33px] max-[768px]:[&_.ui-workspace-iconTile]:h-[33px] max-[768px]:[&_.ui-workspace-iconTile_svg]:w-[18px] max-[768px]:[&_strong]:text-[11px] max-[768px]:[&_small]:text-[9px] max-[360px]:flex-col max-[360px]:items-start"
              >
                <IconTile icon={item.icon} />
                <span>
                  <strong>{item.title}</strong>
                  <small>{item.text}</small>
                </span>
              </Link>
            ))}
          </div>
        </div>
        <div>
          <SectionHeading
            title="آخرین درخواست من"
            action={<MoreLink href={routes.dashboard("resident", "tickets")}>پیگیری</MoreLink>}
          />
          <div className="bg-surface [border:1px_solid_var(--border)] rounded-[13px] overflow-hidden [&_>_.ui-workspace-row]:px-[17px]">
            {myTickets.slice(0, 2).map((ticket) => (
              <Link
                key={ticket.id}
                href={`${routes.dashboard("resident", "tickets")}#ticket-${ticket.id}`}
                className="ui-workspace-row flex justify-between items-center gap-3 py-[15px] px-0 [border-bottom:1px_solid_var(--line)] [&:last-child]:[border-bottom:0] [&_strong]:text-[12px] [&_strong]:font-semibold [&_p]:block [&_p]:text-[10px] [&_p]:text-[color:var(--secondary)] [&_p]:mt-[3px] [&_small]:block [&_small]:text-[10px] [&_small]:text-[color:var(--secondary)] [&_small]:mt-[3px]"
              >
                <div>
                  <strong>{ticket.title}</strong>
                  <small>
                    واحد {formatNumber(resident.unit)} · {ticket.date}
                  </small>
                </div>
                <TicketStatus ticket={ticket} />
              </Link>
            ))}
          </div>
          <SectionHeading title="تابلوی اعلانات" />
          <Panel title="خبرهای ساختمان">
            {notices.map((notice) => (
              <div
                className="ui-workspace-row flex justify-between items-center gap-3 py-[15px] px-0 [border-bottom:1px_solid_var(--line)] [&:last-child]:[border-bottom:0] [&_strong]:text-[12px] [&_strong]:font-semibold [&_p]:block [&_p]:text-[10px] [&_p]:text-[color:var(--secondary)] [&_p]:mt-[3px] [&_small]:block [&_small]:text-[10px] [&_small]:text-[color:var(--secondary)] [&_small]:mt-[3px]"
                key={notice.title}
              >
                <div>
                  <strong>{notice.title}</strong>
                  <p>{notice.text}</p>
                  <small>{notice.date}</small>
                </div>
              </div>
            ))}
          </Panel>
        </div>
      </div>
    </>
  );
}
