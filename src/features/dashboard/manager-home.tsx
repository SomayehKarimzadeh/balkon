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
import { useDemo } from "./demo-context";
import { QuickAccess } from "./quick-access";
import { useState } from "react";
import { SetupDialog } from "./setup-dialog";
import { building, formatNumber } from "./demo-data";
import { ManagerSummary, CollectionChart } from "./manager-summary";
import { DebtorList } from "./debtor-list";
import { PageHeading, Panel, MoreLink, SectionHeading, IconTile } from "./ui";
import { TicketStatus } from "./ticket-status";
import styles from "./workspace.module.css";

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
      <div className={styles.mobileHome}>
        <div className={styles.balanceCard}>
          <small>جمع موجودی حساب‌های ساختمان</small>
          <div className={styles.balanceAmount}>
            {formatNumber(building.balance)}
            <small>تومان</small>
          </div>
          <Link href={routes.dashboard("manager", "finance")}>
            مشاهده امور مالی
            <ArrowLeft size={17} aria-hidden="true" />
          </Link>
        </div>
        <div className={styles.smallStats} style={{ marginTop: 13 }}>
          {[
            { count: 24, label: "واحد ساختمان", section: "building" },
            { count: 3, label: "واحد بدهکار", section: "finance" },
            { count: activeTickets.length, label: "درخواست باز", section: "tickets" },
          ].map((item) => (
            <Link
              className={styles.smallStat}
              key={item.label}
              href={routes.dashboard("manager", item.section as "building" | "finance" | "tickets")}
            >
              <strong>{formatNumber(item.count)}</strong>
              <small>{item.label}</small>
            </Link>
          ))}
        </div>
        <SectionHeading title="دسترسی سریع" />
        <div className={styles.shortcutGrid}>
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
              className={styles.shortcut}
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
          className={`${styles.quickAction} ${styles.setupAction}`}
          style={{ width: "100%", marginTop: 13 }}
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
        <div className={styles.list}>
          {activeTickets.slice(0, 3).map((ticket) => (
            <Link
              key={ticket.id}
              href={`${routes.dashboard("manager", "tickets")}#ticket-${ticket.id}`}
              className={styles.row}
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
      <div className={styles.desktopHome}>
        <QuickAccess />
        <ManagerSummary
          openTickets={activeTickets.length}
          urgentTickets={activeTickets.filter((ticket) => ticket.urgent).length}
        />
        <div className={styles.homeGrid}>
          <Panel
            title="درخواست‌ها و تیکت‌های فعال"
            icon={ListChecks}
            action={<MoreLink href={routes.dashboard("manager", "tickets")} />}
          >
            {activeTickets.slice(0, 5).map((ticket) => (
              <Link
                href={`${routes.dashboard("manager", "tickets")}#ticket-${ticket.id}`}
                key={ticket.id}
                className={styles.ticketRow}
              >
                <span className={styles.priorityDot} data-urgent={ticket.urgent} />
                <div className={styles.ticketRowContent}>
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
