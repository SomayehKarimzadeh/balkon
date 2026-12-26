import Link from "next/link";
import { ChartNoAxesCombined, CreditCard, House, Ticket, Wallet } from "lucide-react";
import { routes } from "@/config/routes";
import { building, debtors, formatNumber } from "./demo-data";
import { IconTile, Panel, type Tone } from "./ui";
import styles from "./workspace.module.css";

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
      detail: `${formatNumber(debtors.reduce((sum, item) => sum + item.amount, 0) / 1000)} هزار تومان`,
      icon: CreditCard,
      tone: "red",
      section: "finance",
    },
    {
      value: formatNumber(openTickets),
      label: "درخواست باز",
      detail: `${formatNumber(urgentTickets)} مورد اضطراری`,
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
    <section className={styles.kpiGrid} aria-label="خلاصه وضعیت ساختمان">
      {cards.map((card, index) => (
        <Link
          key={card.label}
          className={styles.kpi}
          href={routes.dashboard("manager", card.section)}
        >
          <div className={styles.kpiTop}>
            <div>
              <strong className={styles.kpiValue}>{card.value}</strong>
              <span className={styles.kpiLabel}>{card.label}</span>
            </div>
            <IconTile icon={card.icon} tone={card.tone as Tone} />
          </div>
          <small className={styles.kpiDetail} data-negative={index === 1 || index === 2}>
            {card.detail}
          </small>
          {index === 4 && (
            <div className={styles.occupancy}>
              <div>
                <span>مالک</span>
                <i>
                  <b style={{ width: "50%" }} />
                </i>
                <small>۵۰٪ (۱۲)</small>
              </div>
              <div>
                <span>مستأجر</span>
                <i>
                  <b style={{ width: "25%" }} />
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
    { label: "پرداخت‌شده", value: 18, color: "#248d70", dash: 81.82, offset: 0 },
    { label: "معوق", value: 3, color: "#da6b70", dash: 13.64, offset: -81.82 },
    { label: "بخشیده‌شده", value: 1, color: "#d2ad64", dash: 4.54, offset: -95.46 },
  ];
  return (
    <Panel title="ترکیب مطالبات">
      <div className={styles.donutWrap}>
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
        <div className={styles.donutCenter}>
          <strong>۸۲٪</strong>
          <small>وصول‌شده</small>
        </div>
      </div>
      <div className={styles.chartLegend}>
        {segments.map((segment) => (
          <div key={segment.label}>
            <span>
              <i style={{ background: segment.color }} />
              {segment.label}
            </span>
            <strong>{formatNumber(segment.value)} واحد</strong>
          </div>
        ))}
      </div>
      <p className={styles.chartFootnote}>از مجموع ۲۲ واحد قابل شارژ · داده‌های نمونه</p>
    </Panel>
  );
}
