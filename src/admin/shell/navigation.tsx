"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, UserRound, ClipboardList, Layers3, Building2 } from "lucide-react";
import { adminRoutes } from "../routes";
import { AdminLogoutButton } from "../auth/logout-button";

export function AdminNavigation() {
  const pathname = usePathname();
  return (
    <nav
      aria-label="منوی ادمین"
      className="grid grid-cols-2 gap-1 rounded-2xl border border-line bg-surface p-2 shadow-sm sm:grid-cols-3 lg:grid-cols-1 lg:gap-2 lg:p-3"
    >
      {[
        { href: adminRoutes.home, label: "پیشخوان", icon: LayoutDashboard },
        { href: adminRoutes.buildings, label: "ساختمان‌ها", icon: Building2 },
        { href: adminRoutes.buildingRequests, label: "درخواست‌های ساختمان", icon: ClipboardList },
        { href: adminRoutes.subscriptionPlans, label: "پلن‌های اشتراک", icon: Layers3 },
        { href: adminRoutes.profile, label: "حساب من", icon: UserRound },
      ].map(({ href, label, icon: Icon }) => (
        <Link
          key={href}
          href={href}
          aria-current={
            pathname === href || (href === adminRoutes.buildings && pathname.startsWith(`${href}/`))
              ? "page"
              : undefined
          }
          className="flex min-h-18 flex-col items-center justify-center gap-1 rounded-xl px-2 py-2 text-sm font-semibold text-muted hover:bg-soft aria-[current=page]:bg-brand aria-[current=page]:text-white aria-[current=page]:shadow-sm aria-[current=page]:hover:bg-brand sm:min-h-14 sm:flex-row sm:gap-2 lg:justify-start lg:px-3 lg:text-base"
        >
          <Icon size={20} className="shrink-0" aria-hidden="true" /> {label}
        </Link>
      ))}
      <AdminLogoutButton />
    </nav>
  );
}
