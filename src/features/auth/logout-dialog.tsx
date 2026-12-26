"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { LogOut, X, LoaderCircle } from "lucide-react";
import { useLogout } from "@/hooks/use-logout";
import { routes } from "@/config/routes";
import styles from "./logout.module.css";

export function LogoutButton({
  className = "",
  hasSession = true,
  compact = false,
}: {
  className?: string;
  hasSession?: boolean;
  compact?: boolean;
}) {
  const [open, setOpen] = useState(false);
  if (!hasSession)
    return (
      <Link href={routes.home} className={className}>
        <LogOut size={17} aria-hidden="true" /> خروج از پیش‌نمایش
      </Link>
    );
  return (
    <>
      <button
        type="button"
        className={`${styles.trigger} ${className}`}
        onClick={() => setOpen(true)}
      >
        <LogOut size={17} aria-hidden="true" /> خروج
        <span className={compact ? "sr-only sm:not-sr-only" : undefined}> از حساب کاربری</span>
      </button>
      {open && <LogoutDialog onClose={() => setOpen(false)} />}
    </>
  );
}

function LogoutDialog({ onClose }: { onClose: () => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const logout = useLogout();
  const busy = logout.isPending || logout.isSuccess;

  useEffect(() => {
    const dialog = dialogRef.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  return (
    <dialog
      ref={dialogRef}
      className={styles.dialog}
      aria-labelledby="logout-title"
      aria-describedby="logout-description"
      onCancel={(event) => {
        event.preventDefault();
        if (!busy) onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget && !busy) onClose();
      }}
    >
      <div className={styles.content}>
        <button
          type="button"
          className={styles.close}
          aria-label="بستن"
          disabled={busy}
          onClick={onClose}
        >
          <X size={20} aria-hidden="true" />
        </button>
        <span className={styles.icon}>
          <LogOut size={28} aria-hidden="true" />
        </span>
        <h2 id="logout-title">از حساب کاربری خارج می‌شوید؟</h2>
        <p id="logout-description">
          فقط از این دستگاه خارج می‌شوید. برای ورود دوباره می‌توانید از کد پیامکی یا رمز عبور
          استفاده کنید.
        </p>
        {logout.error && (
          <p className={styles.error} role="alert">
            {logout.error.message}
          </p>
        )}
        <div className={styles.actions}>
          <button
            type="button"
            className={styles.cancel}
            disabled={busy}
            onClick={onClose}
            autoFocus
          >
            انصراف
          </button>
          <button
            type="button"
            className={styles.confirm}
            disabled={busy}
            onClick={() => logout.mutate()}
            aria-busy={logout.isPending}
          >
            {busy ? (
              <LoaderCircle size={18} className={styles.spinner} aria-hidden="true" />
            ) : (
              <LogOut size={18} aria-hidden="true" />
            )}
            {busy ? "در حال خروج…" : "بله، خارج می‌شوم"}
          </button>
        </div>
      </div>
    </dialog>
  );
}
