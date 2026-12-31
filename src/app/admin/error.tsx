"use client";
import Link from "next/link";
import { RefreshCw } from "lucide-react";
import { adminRoutes } from "@/admin/routes";
export default function AdminPanelError({ reset }: { reset: () => void }) {
  return (
    <main
      id="main-content"
      className="mx-auto grid min-h-dvh max-w-lg content-center gap-5 px-5 text-ink"
    >
      <h1 className="text-xl font-bold">دریافت اطلاعات پنل ممکن نشد</h1>
      <p role="alert" className="text-base leading-8 text-muted">
        ارتباط با سرویس ادمین برقرار نشد. دوباره تلاش کنید.
      </p>
      <button
        type="button"
        onClick={reset}
        className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-brand px-4 text-base font-semibold text-white"
      >
        <RefreshCw size={19} aria-hidden="true" /> تلاش دوباره
      </button>
      <Link
        href={adminRoutes.login}
        className="inline-flex min-h-12 items-center justify-center rounded-xl border border-line text-base text-link"
      >
        صفحه ورود ادمین
      </Link>
    </main>
  );
}
