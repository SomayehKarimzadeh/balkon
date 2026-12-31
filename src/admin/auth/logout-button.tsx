"use client";
import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { LoaderCircle, LogOut } from "lucide-react";
import { userErrorMessage } from "@/lib/user-error-message";
import { endAdminSession } from "../services/auth";
import { adminRoutes } from "../routes";
import { LogoutConfirmation } from "@/components/ui/logout-confirmation";

export function AdminLogoutButton() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [open, setOpen] = useState(false);
  const submitting = useRef(false);
  async function logout() {
    if (submitting.current) return;
    submitting.current = true;
    setBusy(true);
    setMessage("");
    try {
      await endAdminSession();
      router.replace(adminRoutes.login);
      router.refresh();
    } catch (error) {
      setMessage(
        userErrorMessage(
          error instanceof Error ? error.message : null,
          "خروج انجام نشد؛ دوباره تلاش کنید.",
        ),
      );
      submitting.current = false;
      setBusy(false);
    }
  }
  return (
    <div className="min-w-0">
      <button
        type="button"
        onClick={() => {
          setMessage("");
          setOpen(true);
        }}
        aria-haspopup="dialog"
        disabled={busy}
        className="flex min-h-18 w-full flex-col items-center justify-center gap-1 rounded-xl px-2 py-2 text-sm font-semibold text-danger hover:bg-danger-soft disabled:opacity-60 sm:min-h-14 sm:flex-row sm:gap-2 lg:justify-start lg:px-3 lg:text-base"
      >
        {busy ? (
          <LoaderCircle size={20} className="shrink-0 animate-spin" aria-hidden="true" />
        ) : (
          <LogOut size={20} className="shrink-0" aria-hidden="true" />
        )}
        {busy ? "در حال خروج…" : "خروج"}
      </button>
      {open && (
        <LogoutConfirmation
          busy={busy}
          error={message}
          onConfirm={logout}
          onClose={() => {
            if (!busy) setOpen(false);
          }}
          description="برای ورود دوباره به پنل ادمین، شماره موبایل، رمز عبور و کد پیامکی لازم است."
        />
      )}
    </div>
  );
}
