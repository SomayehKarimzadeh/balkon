import type { ReactNode } from "react";
import { ShieldCheck } from "lucide-react";
import { Brand } from "@/components/layout/brand";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { AdminNavigation } from "./navigation";

export function AdminShell({
  displayName,
  children,
}: {
  displayName: string;
  children: ReactNode;
}) {
  return (
    <div className="min-h-dvh bg-canvas text-ink">
      <header className="border-b border-line bg-surface">
        <div className="mx-auto flex min-h-24 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex items-center gap-5">
            <Brand />
            <span className="hidden items-center gap-2 border-s border-line ps-5 text-sm font-semibold text-link sm:inline-flex">
              <ShieldCheck size={19} aria-hidden="true" /> مدیریت سامانه
            </span>
          </div>
          <div className="flex items-center gap-4">
            <span className="hidden text-sm font-semibold lg:inline">{displayName}</span>
            <ThemeToggle />
          </div>
        </div>
      </header>
      <div className="mx-auto grid min-w-0 max-w-7xl gap-5 px-4 py-5 sm:px-6 sm:py-7 lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-7">
        <aside className="min-w-0">
          <AdminNavigation />
        </aside>
        <main id="main-content" className="grid min-w-0 content-start gap-5">
          {children}
        </main>
      </div>
    </div>
  );
}
