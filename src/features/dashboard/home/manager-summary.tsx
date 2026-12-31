import Link from "next/link";
import { ChartNoAxesCombined, CreditCard, House, Ticket, Wallet } from "lucide-react";
import { routes } from "@/config/routes";
import { building, debtors, formatNumber } from "../demo/demo-data";
import { IconTile, Panel, type Tone } from "../shared/ui";
export function ManagerSummary({
  openTickets,
  urgentTickets,
}: {
  openTickets: number;
  urgentTickets: number;
}) {
  const cards = [
    {
      value: formatNumber(building.balance / 1000),
      label: "موجودی صندوق (هزار تومان)",
      detail: "+۱۲٪ نسبت به ماه قبل",
      icon: Wallet,
      tone: "blue",
      section: "finance",
    },
    {
      value: "۳",
      label: "واحد بدهکار",
      detail: `${formatNumber(debtors.reduce((sum, item) => sum + item.amount, 0) / 1000)} \u0647\u0632\u0627\u0631 \u062A\u0648\u0645\u0627\u0646`,
      icon: CreditCard,
      tone: "red",
      section: "finance",
    },
    {
      value: formatNumber(openTickets),
      label: "درخواست باز",
      detail: `${formatNumber(urgentTickets)} \u0645\u0648\u0631\u062F \u0627\u0636\u0637\u0631\u0627\u0631\u06CC`,
      icon: Ticket,
      tone: "gold",
      section: "tickets",
    },
    {
      value: "۸۲٪",
      label: "نرخ وصول شارژ ماه",
      detail: "۱۸ از ۲۲ واحد",
      icon: ChartNoAxesCombined,
      tone: "green",
      section: "finance",
    },
    {
      value: "۷۵٪",
      label: "نرخ اشغال واحدها",
      detail: "۱۸ واحد ساکن از ۲۴ واحد",
      icon: House,
      tone: "purple",
      section: "building",
    },
  ] as const;
  return (
    <section
      className="grid grid-cols-[repeat(5,_minmax(0,_1fr))] gap-[13px] mb-[21px] max-[1280px]:grid-cols-[repeat(3,_minmax(0,_1fr))] max-[1024px]:gap-[10px] max-[768px]:grid-cols-[repeat(2,_minmax(0,_1fr))] max-[768px]:gap-[10px] max-[768px]:mb-[17px]"
      aria-label="خلاصه وضعیت ساختمان"
    >
      {cards.map((card, index) => (
        <Link
          key={card.label}
          className="py-[18px] px-[15px] [border:1px_solid_var(--border)] rounded-[13px] bg-surface min-w-0 [&_.ui-workspace-iconTile]:w-[35px] [&_.ui-workspace-iconTile]:h-[35px] [&_.ui-workspace-iconTile]:rounded-[10px] [&_.ui-workspace-iconTile_svg]:w-[18px] max-[1024px]:py-[15px] max-[1024px]:px-3 max-[768px]:py-4 max-[768px]:px-[13px] max-[768px]:[&:last-child]:[grid-column:1/-1] max-[360px]:py-[14px] max-[360px]:px-[10px] max-[360px]:[&_.ui-workspace-iconTile]:w-[30px] max-[360px]:[&_.ui-workspace-iconTile]:h-[30px]"
          href={routes.dashboard("manager", card.section)}
        >
          <div className="flex justify-between gap-[7px] items-start">
            <div>
              <strong className="block text-[26px] [font-weight:750] leading-[1.3] tracking-[-0.4px] max-[1024px]:text-[23px] max-[768px]:text-[26px] max-[360px]:text-[24px]">
                {card.value}
              </strong>
              <span className="block text-[10px] text-[color:var(--secondary)] mt-[9px]">
                {card.label}
              </span>
            </div>
            <IconTile icon={card.icon} tone={card.tone as Tone} />
          </div>
          <small
            className="block text-[9px] text-[color:var(--positive)] mt-[10px] [&[data-negative=true]]:text-[color:var(--negative)]"
            data-negative={index === 1 || index === 2}
          >
            {card.detail}
          </small>
          {index === 4 && (
            <div className="[border-top:1px_solid_var(--line)] pt-[9px] mt-[10px] grid gap-[6px] [&_>_div]:flex [&_>_div]:items-center [&_>_div]:gap-[6px] [&_>_div]:text-muted [&_>_div]:text-[8px] [&_>_div_>_span]:w-[30px] [&_i]:flex-1 [&_i]:[background:var(--surface-soft)] [&_i]:h-[4px] [&_i]:rounded-[4px] [&_i]:overflow-hidden [&_b]:block [&_b]:h-full [&_b]:[background:#537fab] [&_b]:rounded-[inherit] [&_>_div:last-child_b]:[background:#d4ae62] [&_small]:text-[8px] [&_small]:min-w-[37px] max-[768px]:flex max-[768px]:gap-5 max-[768px]:[&_>_div]:flex-1">
              <div>
                <span>مالک</span>
                <i>
                  <b className="w-1/2" />
                </i>
                <small>۵۰٪ (۱۲)</small>
              </div>
              <div>
                <span>مستأجر</span>
                <i>
                  <b className="w-1/4" />
                </i>
                <small>۲۵٪ (۶)</small>
              </div>
            </div>
          )}
        </Link>
      ))}
    </section>
  );
}
export function CollectionChart() {
  const segments = [
    {
      label: "پرداخت‌شده",
      value: 18,
      color: "#248d70",
      colorClass: "bg-[#248d70]",
      dash: 81.82,
      offset: 0,
    },
    {
      label: "معوق",
      value: 3,
      color: "#da6b70",
      colorClass: "bg-[#da6b70]",
      dash: 13.64,
      offset: -81.82,
    },
    {
      label: "بخشیده‌شده",
      value: 1,
      color: "#d2ad64",
      colorClass: "bg-[#d2ad64]",
      dash: 4.54,
      offset: -95.46,
    },
  ];
  return (
    <Panel title="ترکیب مطالبات">
      <div className="ui-workspace-donutWrap relative w-[min(174px,_100%)] [aspect-ratio:1] [margin:22px_auto_20px] [&_svg]:block [&_svg]:w-full [&_svg]:h-full [&_svg]:[transform:rotate(-90deg)]">
        <svg
          viewBox="0 0 120 120"
          role="img"
          aria-label="۱۸ واحد پرداخت‌شده، ۳ واحد معوق، ۱ واحد بخشیده‌شده"
        >
          {segments.map((segment) => (
            <circle
              key={segment.label}
              cx="60"
              cy="60"
              r="47"
              fill="none"
              stroke={segment.color}
              strokeWidth="16"
              pathLength="100"
              strokeDasharray={`${segment.dash - 0.8} ${100 - segment.dash + 0.8}`}
              strokeDashoffset={segment.offset}
            />
          ))}
        </svg>
        <div className="absolute [inset:0] flex flex-col items-center justify-center [&_strong]:text-[31px] [&_strong]:leading-[1.4] [&_strong]:[font-weight:750] [&_small]:text-[10px] [&_small]:text-[color:var(--secondary)]">
          <strong>۸۲٪</strong>
          <small>وصول‌شده</small>
        </div>
      </div>
      <div className="grid gap-3 [&_>_div]:flex [&_>_div]:justify-between [&_>_div]:items-center [&_>_div]:text-[10px] [&_>_div]:text-[color:var(--secondary)] [&_>_div]:gap-2 [&_span]:flex [&_span]:items-center [&_span]:gap-[6px] [&_i]:w-[7px] [&_i]:h-[7px] [&_i]:rounded-[2px]">
        {segments.map((segment) => (
          <div key={segment.label}>
            <span>
              <i className={segment.colorClass} />
              {segment.label}
            </span>
            <strong>{formatNumber(segment.value)} واحد</strong>
          </div>
        ))}
      </div>
      <p className="text-[9px] text-muted [background:var(--surface-soft)] py-2 px-[10px] rounded-[7px] mt-4">
        از مجموع ۲۲ واحد قابل شارژ · داده‌های نمونه
      </p>
    </Panel>
  );
}
