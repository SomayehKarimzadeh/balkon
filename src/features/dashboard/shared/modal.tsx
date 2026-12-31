"use client";
import { useEffect, useId, useRef } from "react";
import { X } from "lucide-react";
export function Modal({
  title,
  description,
  children,
  onClose,
  compact = false,
  preventClose = false,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
  onClose: () => void;
  compact?: boolean;
  preventClose?: boolean;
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
      className={`fixed [inset:0] m-auto w-[min(650px,_calc(100%_-_32px))] max-h-[calc(100dvh_-_40px)] [border:1px_solid_var(--line)] rounded-[17px] bg-surface p-0 text-ink [box-shadow:0_30px_100px_#10253f30] overflow-y-auto [&.ui-workspace-compactDialog]:w-[min(520px,_calc(100%_-_32px))] [&.ui-workspace-compactDialog]:max-h-[calc(100dvh_-_32px)] [&::backdrop]:[background:#0c203866] [&::backdrop]:[backdrop-filter:blur(3px)] max-[768px]:max-h-[calc(100dvh_-_28px)] ${compact ? "ui-workspace-compactDialog" : ""}`}
      aria-labelledby={id}
      onCancel={(event) => {
        if (preventClose) event.preventDefault();
      }}
      onClose={() => {
        // Strict Mode closes and reopens the dialog while replaying effects.
        // Ignore the queued close event if the dialog has already reopened.
        if (!ref.current?.open) onClose();
      }}
    >
      <header className="flex items-center gap-3 py-5 px-[23px] [border-bottom:1px_solid_var(--border)] [&_h2]:text-[16px] [&_h2]:font-bold [&_p]:text-[10px] [&_p]:text-[color:var(--secondary)] [&_p]:mt-[3px] max-[768px]:p-4 max-[768px]:[&_h2]:text-[14px]">
        <div>
          <h2 id={id}>{title}</h2>
          {description && <p>{description}</p>}
        </div>
        <button
          type="button"
          className="grid place-items-center w-[48px] h-[48px] border-0 rounded-[8px] [background:var(--surface-soft)] text-muted cursor-pointer ms-auto shrink-0"
          disabled={preventClose}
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
