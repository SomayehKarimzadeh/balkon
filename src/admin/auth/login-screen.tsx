import Link from "next/link";
import { ArrowRight, KeyRound, MessageSquareText, ShieldCheck } from "lucide-react";
import { Brand } from "@/components/layout/brand";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { AdminLoginForm } from "./login-form";

export function AdminLoginScreen({
  initialMobile,
  notice,
}: {
  initialMobile?: string;
  notice?: string;
}) {
  return (
    <div className="min-h-dvh bg-canvas text-ink">
      <header className="border-b border-line bg-surface">
        <div className="mx-auto flex min-h-24 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
          <Brand />
          <ThemeToggle />
        </div>
      </header>
      <main
        id="main-content"
        className="mx-auto w-full max-w-5xl px-4 py-6 sm:px-6 sm:py-10 lg:py-16"
      >
        <div className="grid min-w-0 overflow-hidden rounded-3xl border border-line bg-surface shadow-[0_12px_48px_#102b4610] lg:grid-cols-2">
          <section aria-labelledby="admin-login-title" className="min-w-0 p-5 sm:p-8 lg:p-10">
            <span className="inline-flex items-center gap-2 rounded-full bg-info-soft px-3 py-1 text-sm font-semibold text-link">
              <ShieldCheck size={17} aria-hidden="true" /> پنل ادمین بالکن
            </span>
            <h1
              id="admin-login-title"
              className="mt-5 text-2xl font-extrabold leading-10 sm:text-3xl"
            >
              ورود مدیر سامانه
            </h1>
            <p className="mt-3 text-base leading-8 text-muted">
              ابتدا شماره موبایل و رمز عبور، سپس کد پیامکی را وارد کنید.
            </p>
            {notice && (
              <p
                role="status"
                className="mt-4 rounded-xl bg-warning-soft p-3 text-sm leading-7 text-warning"
              >
                {notice}
              </p>
            )}
            <AdminLoginForm initialMobile={initialMobile} />
            <Link
              href="/"
              className="mt-6 inline-flex min-h-12 items-center gap-2 text-sm font-semibold text-link"
            >
              <ArrowRight size={18} aria-hidden="true" /> بازگشت به سایت بالکن
            </Link>
          </section>
          <aside className="relative hidden min-w-0 flex-col justify-center overflow-hidden bg-linear-to-bl from-[#153d64] to-[#091e31] p-10 text-white lg:flex">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -left-24 -top-20 size-80 rounded-full border border-white/10 bg-white/5"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-28 -right-20 size-80 rounded-full border border-white/10"
            />
            <span className="relative mb-8 grid size-24 place-items-center rounded-3xl border border-white/20 bg-white/10 shadow-lg">
              <ShieldCheck size={52} strokeWidth={1.3} aria-hidden="true" />
            </span>
            <h2 className="relative text-2xl! font-extrabold leading-10!">
              مدیریت سامانه،
              <br />
              در فضای اختصاصی شما
            </h2>
            <p className="relative mt-5 text-base leading-8 text-slate-200">
              این بخش ویژه مدیران سامانه بالکن است. ورود با تأیید اطلاعات حساب و کد پیامکی انجام
              می‌شود.
            </p>
            <div className="relative mt-10 grid gap-4 border-t border-white/15 pt-6">
              <p className="flex items-center gap-3 text-sm text-slate-100">
                <KeyRound size={20} aria-hidden="true" /> تأیید اطلاعات حساب
              </p>
              <p className="flex items-center gap-3 text-sm text-slate-100">
                <MessageSquareText size={20} aria-hidden="true" /> تأیید با کد پیامکی
              </p>
              <p className="flex items-center gap-3 text-sm text-slate-100">
                <ShieldCheck size={20} aria-hidden="true" /> دسترسی ویژه مدیران سامانه
              </p>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}
