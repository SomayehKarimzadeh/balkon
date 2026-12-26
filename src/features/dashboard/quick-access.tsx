"use client";
import { useState } from "react";
import Link from "next/link";
import { CircleHelp, ReceiptText, Rocket, TrendingUp, Wallet, Zap } from "lucide-react";
import { routes } from "@/config/routes";
import { IconTile } from "./ui";
import { SetupDialog } from "./setup-dialog";
import styles from "./workspace.module.css";

export function QuickAccess() {
  const [setupOpen, setSetupOpen] = useState(false);
  return (
    <section className={styles.quickAccess} aria-label="دسترسی سریع">
      <div className={styles.quickHeader}>
        <h2>
          <Zap size={17} aria-hidden="true" />
          دسترسی سریع
        </h2>
        <p>
          <CircleHelp size={13} aria-hidden="true" />
          برای شروع، اطلاعات ساختمان را از فایل وارد کنید.
        </p>
      </div>
      <div className={styles.quickGrid}>
        <button
          className={`${styles.quickAction} ${styles.setupAction}`}
          onClick={() => setSetupOpen(true)}
        >
          <span className={styles.setupBadge}>شروع از اینجا</span>
          <IconTile icon={Rocket} tone="gold" />
          <span>
            <strong>راه‌اندازی سریع ساختمان</strong>
            <small>بارگذاری اطلاعات از فایل اکسل یا CSV</small>
          </span>
        </button>
        {[
          {
            id: "expense-menu",
            title: "ثبت هزینه جدید",
            text: "هزینه‌های جاری ساختمان",
            icon: Wallet,
            tone: "red",
          },
          {
            id: "income-menu",
            title: "ثبت درآمد جدید",
            text: "درآمدهای متفرقه ساختمان",
            icon: TrendingUp,
            tone: "green",
          },
          {
            id: "charge-menu",
            title: "صدور شارژ",
            text: "شارژ ماهانه و موردی واحدها",
            icon: ReceiptText,
            tone: "blue",
          },
        ].map((item) => (
          <Link
            className={styles.quickAction}
            key={item.id}
            href={`${routes.dashboard("manager", "finance")}#${item.id}`}
          >
            <IconTile icon={item.icon} tone={item.tone as "red" | "green" | "blue"} />
            <span>
              <strong>{item.title}</strong>
              <small>{item.text}</small>
            </span>
          </Link>
        ))}
      </div>
      {setupOpen && <SetupDialog onClose={() => setSetupOpen(false)} />}
    </section>
  );
}
