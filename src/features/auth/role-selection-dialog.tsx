"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowLeft, Building2, Users } from "lucide-react";
import { roleOptions, type UserRole } from "./roles";
import styles from "./role-selection.module.css";

type RoleSelectionDialogProps = { onConfirm: (role: UserRole) => void };

export function RoleSelectionDialog({ onConfirm }: RoleSelectionDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [selected, setSelected] = useState<UserRole | null>(null);
  const [status, setStatus] = useState("");

  useEffect(() => {
    const dialog = dialogRef.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selected) {
      setStatus("برای ادامه، نقش خود را انتخاب کنید.");
      return;
    }
    onConfirm(selected);
  }

  return (
    <dialog
      ref={dialogRef}
      className={styles.dialog}
      aria-labelledby="role-title"
      aria-describedby="role-description role-preview-note"
      onCancel={(event) => {
        event.preventDefault();
        setStatus("برای ادامه، نقش خود را انتخاب و تأیید کنید.");
      }}
    >
      <form className={styles.content} onSubmit={handleSubmit}>
        <span className={styles.stepLabel}>پیش‌نمایش مرحلهٔ بعد از ورود</span>
        <h2 id="role-title">با چه نقشی وارد می‌شوید؟</h2>
        <p id="role-description" className={styles.description}>
          نقش خود در ساختمان را انتخاب کنید. برای ادامه باید یکی از گزینه‌ها را تأیید کنید.
        </p>
        <fieldset className={styles.options}>
          <legend className="sr-only">نقش شما در ساختمان</legend>
          {roleOptions.map((option) => {
            const Icon = option.id === "manager" ? Building2 : Users;
            return (
              <label className={styles.option} key={option.id}>
                <input
                  type="radio"
                  name="building-role"
                  value={option.id}
                  checked={selected === option.id}
                  onChange={() => {
                    setSelected(option.id);
                    setStatus("");
                  }}
                  required
                  aria-describedby={`role-${option.id}-description`}
                />
                <span className={styles.optionIcon}>
                  <Icon size={24} strokeWidth={1.6} aria-hidden="true" />
                </span>
                <span className={styles.optionText}>
                  <strong>{option.title}</strong>
                  <span id={`role-${option.id}-description`}>{option.description}</span>
                </span>
              </label>
            );
          })}
        </fieldset>
        <p id="role-preview-note" className={styles.previewNote}>
          این مرحله فقط پیش‌نمایش است؛ حساب، نقش یا دسترسی واقعی ایجاد نمی‌شود.
        </p>
        <button type="submit" className={styles.confirm} disabled={!selected}>
          تأیید نقش و ادامهٔ پیش‌نمایش <ArrowLeft size={18} aria-hidden="true" />
        </button>
        <div role="status" className={styles.status}>
          {status}
        </div>
      </form>
    </dialog>
  );
}
