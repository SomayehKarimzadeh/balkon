"use client";
import { useRef, useState } from "react";
import { CircleAlert, LoaderCircle } from "lucide-react";
import { userErrorMessage } from "@/lib/user-error-message";
import { AdminModal } from "./admin-modal";
export function ConfirmAction({
  title,
  description,
  confirmLabel,
  onConfirm,
  onClose,
}: {
  title: string;
  description: string;
  confirmLabel: string;
  onConfirm: () => Promise<void>;
  onClose: () => void;
}) {
  const pending = useRef(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function confirm() {
    if (pending.current) return;
    pending.current = true;
    setBusy(true);
    setError("");
    try {
      await onConfirm();
    } catch (error) {
      setError(userErrorMessage(error instanceof Error ? error.message : null));
    } finally {
      pending.current = false;
      setBusy(false);
    }
  }
  return (
    <AdminModal title={title} busy={busy} onClose={onClose}>
      <div className="grid gap-4 p-5">
        <CircleAlert size={34} className="text-warning" aria-hidden="true" />
        <p className="text-base leading-9">{description}</p>
        {error && (
          <p role="alert" className="rounded-xl bg-danger-soft p-3 text-base leading-8 text-danger">
            {error}
          </p>
        )}
      </div>
      <footer className="flex flex-wrap gap-3 border-t border-line p-4">
        <button
          type="button"
          disabled={busy}
          onClick={() => void confirm()}
          className="flex min-h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-brand px-4 text-base font-bold text-white disabled:opacity-60"
        >
          {busy && (
            <LoaderCircle size={19} className="motion-safe:animate-spin" aria-hidden="true" />
          )}
          {busy ? "در حال انجام…" : confirmLabel}
        </button>
        <button
          type="button"
          disabled={busy}
          onClick={onClose}
          className="min-h-12 rounded-xl border border-line px-5 text-base font-semibold disabled:opacity-60"
        >
          انصراف
        </button>
      </footer>
    </AdminModal>
  );
}
