"use client";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowLeft, Building2, Users } from "lucide-react";
import { roleOptions, type UserRole } from "./roles";
type RoleSelectionDialogProps = {
  onConfirm: (role: UserRole) => void;
};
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
      className="w-[min(490px,_calc(100%_-_32px))] max-h-[calc(100dvh_-_40px)] m-auto p-0 overflow-y-auto bg-surface text-ink [border:1px_solid_var(--line)] rounded-[18px] [box-shadow:0_25px_80px_#09233f25] [&::backdrop]:[background:#061b32a6]"
      aria-labelledby="role-title"
      aria-describedby="role-description role-preview-note"
      onCancel={(event) => {
        event.preventDefault();
        setStatus("برای ادامه، نقش خود را انتخاب و تأیید کنید.");
      }}
    >
      <form
        className="p-8 [&_h2]:text-[25px] [&_h2]:leading-[1.8] [&_h2]:mt-[9px] [&_h2]:[font-weight:750] max-[521px]:py-[27px] max-[521px]:px-[22px] max-[521px]:[&_h2]:text-[22px]"
        onSubmit={handleSubmit}
      >
        <span className="text-[color:var(--brand-strong)] text-[11px]">
          پیش‌نمایش مرحلهٔ بعد از ورود
        </span>
        <h2 id="role-title">با چه نقشی وارد می‌شوید؟</h2>
        <p id="role-description" className="text-muted text-[12px] leading-[2.2] mt-[11px]">
          نقش خود در ساختمان را انتخاب کنید. برای ادامه باید یکی از گزینه‌ها را تأیید کنید.
        </p>
        <fieldset className="grid gap-3 [margin:24px_0_0] p-0 border-0 min-w-0">
          <legend className="sr-only">نقش شما در ساختمان</legend>
          {roleOptions.map((option) => {
            const Icon = option.id === "manager" ? Building2 : Users;
            return (
              <label
                className="flex items-center gap-3 py-[17px] px-[15px] [border:1px_solid_var(--line)] rounded-[11px] cursor-pointer [&:has(input:checked)]:[border-color:var(--brand-strong)] [&:has(input:checked)]:[background:var(--brand-soft)] [&:has(input:checked)]:[box-shadow:0_0_0_1px_var(--brand-strong)] [&:has(input:focus-visible)]:[outline:3px_solid_var(--accent-strong)] [&:has(input:focus-visible)]:[outline-offset:4px] [&_input]:shrink-0 [&_input]:w-[18px] [&_input]:h-[18px] [&_input]:[accent-color:var(--brand-strong)] max-[521px]:gap-[10px] max-[521px]:py-[14px] max-[521px]:px-3"
                key={option.id}
              >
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
                <span className="w-[42px] h-[44px] grid place-items-center [background:var(--brand-soft)] text-[color:var(--brand-strong)] rounded-[10px] shrink-0 max-[521px]:w-[34px] max-[521px]:h-[38px]">
                  <Icon size={24} strokeWidth={1.6} aria-hidden="true" />
                </span>
                <span className="flex flex-col gap-[5px] [&_strong]:text-[14px] [&_strong]:[font-weight:650] [&_>_span]:text-muted [&_>_span]:text-[10px] [&_>_span]:leading-[2] max-[521px]:[&_strong]:text-[13px] max-[521px]:[&_>_span]:text-[10px]">
                  <strong>{option.title}</strong>
                  <span id={`role-${option.id}-description`}>{option.description}</span>
                </span>
              </label>
            );
          })}
        </fieldset>
        <p
          id="role-preview-note"
          className="text-muted [background:var(--canvas)] [border:1px_solid_var(--line)] rounded-[8px] py-[11px] px-3 text-[10px] leading-[2] mt-5"
        >
          این مرحله فقط پیش‌نمایش است؛ حساب، نقش یا دسترسی واقعی ایجاد نمی‌شود.
        </p>
        <button
          type="submit"
          className="w-full min-h-[50px] border-0 rounded-[9px] py-3 px-[14px] flex items-center justify-center gap-3 [background:var(--brand)] text-[color:var(--on-brand)] text-[12px] font-semibold mt-5 [&:disabled]:[background:var(--surface-soft)] [&:disabled]:text-muted [&:disabled]:cursor-not-allowed"
          disabled={!selected}
        >
          تأیید نقش و ادامهٔ پیش‌نمایش <ArrowLeft size={18} aria-hidden="true" />
        </button>
        <div role="status" className="text-muted text-[11px] leading-[2] [&:not(:empty)]:mt-3">
          {status}
        </div>
      </form>
    </dialog>
  );
}
