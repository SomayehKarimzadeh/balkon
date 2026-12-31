"use client";
import { useEffect, useId, useRef } from "react";
import { createPortal } from "react-dom";
import { LoaderCircle, LogOut, X } from "lucide-react";
import { userErrorMessage } from "@/lib/user-error-message";

export function LogoutConfirmation({
  busy,
  error,
  description,
  onConfirm,
  onClose,
}: {
  busy: boolean;
  error?: string;
  description: string;
  onConfirm: () => void;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();
  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);
  if (typeof document === "undefined") return null;
  return createPortal(
    <dialog
      ref={ref}
      aria-labelledby={`${id}-title`}
      aria-describedby={`${id}-description`}
      className="fixed inset-0 m-auto max-h-[calc(100dvh_-_32px)] w-[min(440px,_calc(100%_-_32px))] overflow-y-auto rounded-3xl border border-line bg-surface p-0 text-ink shadow-2xl backdrop:bg-[#09233f99] backdrop:backdrop-blur-sm"
      onCancel={(event) => {
        event.preventDefault();
        if (!busy) onClose();
      }}
      onClose={() => {
        if (!ref.current?.open && !busy) onClose();
      }}
    >
      <div className="relative p-5 text-center sm:p-7">
        <button
          type="button"
          aria-label="بستن پنجره"
          disabled={busy}
          onClick={onClose}
          className="absolute end-2 top-2 grid size-12 place-items-center rounded-xl text-muted hover:bg-soft disabled:opacity-50"
        >
          <X size={21} aria-hidden="true" />
        </button>
        <span className="mx-auto mb-5 mt-3 grid size-16 place-items-center rounded-2xl bg-danger-soft text-danger">
          <LogOut size={29} aria-hidden="true" />
        </span>
        <h2 id={`${id}-title`} className="text-xl! font-bold leading-9!">
          مطمئن هستید می‌خواهید خارج شوید؟
        </h2>
        <p id={`${id}-description`} className="mt-3 text-sm leading-7 text-muted">
          {description}
        </p>
        {error && (
          <p
            role="alert"
            className="mt-4 rounded-xl bg-danger-soft p-3 text-start text-sm leading-7 text-danger"
          >
            {userErrorMessage(error)}
          </p>
        )}
        <div className="mt-6 grid gap-3 min-[400px]:grid-cols-2">
          <button
            type="button"
            autoFocus
            disabled={busy}
            onClick={onClose}
            className="min-h-12 rounded-xl border border-line bg-surface px-4 py-3 text-base font-semibold text-link hover:bg-soft disabled:opacity-60"
          >
            انصراف
          </button>
          <button
            type="button"
            disabled={busy}
            aria-busy={busy}
            onClick={onConfirm}
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#ad3939] px-4 py-3 text-base font-semibold text-white hover:bg-[#922b2b] disabled:opacity-60"
          >
            {busy ? (
              <LoaderCircle size={19} className="animate-spin" aria-hidden="true" />
            ) : (
              <LogOut size={19} aria-hidden="true" />
            )}
            {busy ? "در حال خروج…" : "بله، خارج می‌شوم"}
          </button>
        </div>
      </div>
    </dialog>,
    document.body,
  );
}
