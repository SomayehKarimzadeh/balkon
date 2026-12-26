"use client";
import Link from "next/link";
import { ArrowLeft, Building2, CreditCard, MessageSquareText, Wallet } from "lucide-react";
import { routes } from "@/config/routes";
import { useDemo } from "./demo-context";
import { formatNumber, notices } from "./demo-data";
import { IconTile, PageHeading, SectionHeading, Panel, Pill, MoreLink } from "./ui";
import { TicketStatus } from "./ticket-status";
import styles from "./workspace.module.css";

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
        title={`سلام، ${resident.name}`}
        subtitle={`مجتمع الماس · ${resident.role} واحد ${formatNumber(resident.unit)}`}
      />
      <div className={styles.twoColumns}>
        <div>
          <div className={styles.balanceCard}>
            <small>مانده بدهی من · واحد {formatNumber(resident.unit)}</small>
            <div className={styles.balanceAmount}>
              {formatNumber(resident.debt)}
              <small>تومان</small>
            </div>
            <Link href={`${routes.dashboard("resident", "finance")}#my-dues-menu`}>
              جزئیات بدهی و پرداخت‌ها
              <ArrowLeft size={17} aria-hidden="true" />
            </Link>
          </div>
          <div className={styles.list} style={{ marginTop: 14 }}>
            <div className={styles.row}>
              <div>
                <strong>آخرین شارژ</strong>
                <small>{resident.charge}</small>
              </div>
              <Pill tone="gold">پرداخت نشده</Pill>
            </div>
          </div>
          <SectionHeading title="دسترسی سریع" />
          <div className={styles.shortcutGrid}>
            {shortcuts.map((item) => (
              <Link
                key={item.title}
                href={`${routes.dashboard("resident", item.section)}${item.hash ? `#${item.hash}` : ""}`}
                className={styles.shortcut}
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
          <div className={styles.list}>
            {myTickets.slice(0, 2).map((ticket) => (
              <Link
                key={ticket.id}
                href={`${routes.dashboard("resident", "tickets")}#ticket-${ticket.id}`}
                className={styles.row}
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
              <div className={styles.row} key={notice.title}>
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
