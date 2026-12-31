"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { useLogout } from "@/hooks/use-logout";
import { routes } from "@/config/routes";
import { LogoutConfirmation } from "@/components/ui/logout-confirmation";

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
  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        className={`inline-flex min-h-12 items-center justify-start gap-2 border-0 bg-transparent p-2 text-start text-danger ${className}`}
        onClick={() => setOpen(true)}
      >
        <LogOut size={17} aria-hidden="true" /> خروج
        <span className={compact ? "sr-only sm:not-sr-only" : undefined}>
          {hasSession ? " از حساب کاربری" : " از پیش‌نمایش"}
        </span>
      </button>
      {open && <LogoutDialog hasSession={hasSession} onClose={() => setOpen(false)} />}
    </>
  );
}

function LogoutDialog({ hasSession, onClose }: { hasSession: boolean; onClose: () => void }) {
  const logout = useLogout();
  const router = useRouter();
  return (
    <LogoutConfirmation
      busy={logout.isPending || logout.isSuccess}
      error={logout.error?.message}
      onClose={onClose}
      description={
        hasSession
          ? "برای ورود دوباره می‌توانید از کد پیامکی یا رمز عبور استفاده کنید."
          : "از پیش‌نمایش خارج می‌شوید و به صفحه اصلی بالکن برمی‌گردید."
      }
      onConfirm={() => {
        if (hasSession) logout.mutate();
        else router.push(routes.home);
      }}
    />
  );
}
