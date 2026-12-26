"use client";
import { useState } from "react";
import { MessageSquareText } from "lucide-react";
import { debtors, formatNumber } from "./demo-data";
import styles from "./workspace.module.css";
export function DebtorList() {
  const [reminder, setReminder] = useState("");
  return (
    <>
      <div>
        {debtors.map((debtor) => (
          <div className={styles.debtorRow} key={debtor.unit}>
            <div className={styles.debtorIdentity}>
              <span className={styles.avatar}>{debtor.name.slice(0, 1)}</span>
              <div>
                <strong>{debtor.name}</strong>
                <small>واحد {formatNumber(debtor.unit)}</small>
              </div>
            </div>
            <strong className={styles.debtorMoney}>{formatNumber(debtor.amount)}</strong>
            <div className={styles.debtorActions}>
              <small>{formatNumber(debtor.months)} ماه معوق</small>
              <button
                className={styles.reminderButton}
                onClick={() =>
                  setReminder(
                    `یادآوری واحد ${formatNumber(debtor.unit)} پیش‌نمایش شد؛ پیامک واقعی ارسال نمی‌شود.`,
                  )
                }
                aria-label={`پیش‌نمایش یادآوری واحد ${formatNumber(debtor.unit)}`}
              >
                <MessageSquareText size={14} aria-hidden="true" />
                یادآوری{debtor.reminders > 0 && ` (${formatNumber(debtor.reminders)})`}
              </button>
            </div>
          </div>
        ))}
      </div>
      {reminder && (
        <p className={styles.formStatus} role="status">
          {reminder}
        </p>
      )}
      <p className={styles.panelNote}>
        مبالغ به تومان است. یادآوری‌ها در این نسخه فقط پیش‌نمایش هستند.
      </p>
    </>
  );
}
