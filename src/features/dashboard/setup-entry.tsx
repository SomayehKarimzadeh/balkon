"use client";

import { useState } from "react";
import { ArrowLeft, FileSpreadsheet, Rocket, Zap } from "lucide-react";
import { SetupDialog } from "./setup-dialog";
import styles from "./setup.module.css";

export function SetupEntry({ compact = false }: { compact?: boolean }) {
  const [open, setOpen] = useState(false);
  return (
    <section
      className={`${styles.entry} ${compact ? styles.compactEntry : ""}`}
      aria-label="دسترسی سریع"
    >
      <h2 className={styles.sectionTitle}>
        <Zap size={17} aria-hidden="true" />
        دسترسی سریع
      </h2>
      <button
        type="button"
        className={styles.launch}
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
      >
        <span className={styles.launchIcon}>
          <Rocket size={25} aria-hidden="true" />
        </span>
        <span className={styles.launchText}>
          <span className={styles.eyebrow}>شروع راه‌اندازی</span>
          <strong>اطلاعات ساختمان را یک‌جا وارد کنید</strong>
          <span>فایل نمونه را تکمیل کنید و اطلاعات واحدها را پیش از ثبت بررسی کنید.</span>
        </span>
        <span className={styles.launchCta}>
          <FileSpreadsheet size={17} aria-hidden="true" />
          انتخاب فایل
          <ArrowLeft size={17} aria-hidden="true" />
        </span>
      </button>
      {open && <SetupDialog onClose={() => setOpen(false)} />}
    </section>
  );
}
