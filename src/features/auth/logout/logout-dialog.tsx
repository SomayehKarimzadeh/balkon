"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { LogOut, X, LoaderCircle } from "lucide-react";
import { useLogout } from "@/hooks/use-logout";
import { routes } from "@/config/routes";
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
        className={`inline-flex items-center justify-start gap-2 border-0 [background:transparent] p-2 text-[color:#b43e3e] [font:inherit] text-start [&:hover]:text-[color:#8e2525] ${className}`}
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
      className="w-[min(440px,_calc(100%_-_32px))] max-h-[calc(100dvh_-_32px)] overflow-y-auto m-auto p-0 [border:1px_solid_var(--line)] rounded-[20px] bg-white text-ink [box-shadow:0_24px_80px_#09233f35] [&::backdrop]:[background:#09233f99] [&::backdrop]:[backdrop-filter:blur(3px)]"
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
      <div className="relative p-7 text-center [&_h2]:text-[21px] [&_h2]:leading-[1.65] [&_h2]:[font-weight:750] [&_p]:mt-3 [&_p]:text-muted [&_p]:text-[13px] [&_p]:leading-[2] [&_.ui-logout-error]:p-[10px] [&_.ui-logout-error]:[border:1px_solid_#f0d7d4] [&_.ui-logout-error]:rounded-[9px] [&_.ui-logout-error]:[background:#fff1ef] [&_.ui-logout-error]:text-[color:#a42f2f] [&_.ui-logout-error]:text-start max-[381px]:py-6 max-[381px]:px-4 max-[381px]:[&_h2]:text-[18px]">
        <button
          type="button"
          className="absolute [top:14px] [inset-inline-end:14px] w-[36px] h-[36px] grid place-items-center text-muted rounded-[10px] [background:var(--brand-soft)] border-0 [&:disabled]:opacity-[0.6] [&:disabled]:cursor-not-allowed"
          aria-label="بستن"
          disabled={busy}
          onClick={onClose}
        >
          <X size={20} aria-hidden="true" />
        </button>
        <span className="grid place-items-center w-[64px] h-[64px] [margin:0_auto_18px] [border:1px_solid_#f0d7d4] rounded-[20px] [background:#fff1ef] text-[color:#b43e3e]">
          <LogOut size={28} aria-hidden="true" />
        </span>
        <h2 id="logout-title">از حساب کاربری خارج می‌شوید؟</h2>
        <p id="logout-description">
          فقط از این دستگاه خارج می‌شوید. برای ورود دوباره می‌توانید از کد پیامکی یا رمز عبور
          استفاده کنید.
        </p>
        {logout.error && (
          <p className="ui-logout-error" role="alert">
            {logout.error.message}
          </p>
        )}
        <div className="grid grid-cols-[repeat(2,_minmax(0,_1fr))] gap-[10px] mt-[25px] [&_button:disabled]:opacity-[0.6] [&_button:disabled]:cursor-not-allowed max-[381px]:grid-cols-[minmax(0,_1fr)]">
          <button
            type="button"
            className="flex items-center justify-center gap-2 min-h-[48px] p-[10px] rounded-[10px] text-[13px] [font-weight:650] [border:1px_solid_var(--brand-border)] text-brand bg-white"
            disabled={busy}
            onClick={onClose}
            autoFocus
          >
            انصراف
          </button>
          <button
            type="button"
            className="flex items-center justify-center gap-2 min-h-[48px] p-[10px] rounded-[10px] text-[13px] [font-weight:650] [border:1px_solid_#ad3939] [background:#ad3939] text-white [&:hover:not(:disabled)]:[background:#922b2b]"
            disabled={busy}
            onClick={() => logout.mutate()}
            aria-busy={logout.isPending}
          >
            {busy ? (
              <LoaderCircle
                size={18}
                className="animate-spin motion-reduce:animate-none"
                aria-hidden="true"
              />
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
