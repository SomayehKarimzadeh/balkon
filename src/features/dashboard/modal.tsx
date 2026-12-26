"use client";
import { useEffect, useId, useRef } from "react";
import { X } from "lucide-react";
import styles from "./workspace.module.css";

export function Modal({
  title,
  description,
  children,
  onClose,
  compact = false,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
  onClose: () => void;
  compact?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();
  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);
  return (
    <dialog
      ref={ref}
      className={`${styles.dialog} ${compact ? styles.compactDialog : ""}`}
      aria-labelledby={id}
      onClose={() => {
        // Strict Mode closes and reopens the dialog while replaying effects.
        // Ignore the queued close event if the dialog has already reopened.
        if (!ref.current?.open) onClose();
      }}
    >
      <header className={styles.dialogHeader}>
        <div>
          <h2 id={id}>{title}</h2>
          {description && <p>{description}</p>}
        </div>
        <button
          type="button"
          className={styles.closeButton}
          onClick={onClose}
          aria-label="بستن پنجره"
        >
          <X size={19} aria-hidden="true" />
        </button>
      </header>
      {children}
    </dialog>
  );
}
