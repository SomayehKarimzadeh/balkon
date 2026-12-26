"use client";

import Link from "next/link";
import { useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  Bell,
  Building2,
  CalendarDays,
  ChevronDown,
  CircleHelp,
  House,
  MapPin,
  MessageSquareText,
  UserRound,
  Wallet,
} from "lucide-react";
import { Brand } from "@/components/layout/brand";
import { InstallApp } from "@/features/pwa/install-app";
import { routes, type DashboardRole } from "@/config/routes";
import { building } from "./demo-data";
import { useDemo } from "./demo-context";
import { ContextSelectionDialog } from "@/features/auth/context-selection-dialog";
import { LogoutButton } from "@/features/auth/logout-dialog";
import styles from "./workspace.module.css";

const navigation = [
  { section: "home", label: "خانه", icon: House },
  { section: "building", label: "ساختمان", icon: Building2 },
  { section: "finance", label: "امور مالی", icon: Wallet },
  { section: "tickets", label: "درخواست‌ها", icon: MessageSquareText },
  { section: "more", label: "بیشتر", icon: UserRound },
] as const;

function Navigation({ role, mobile = false }: { role: DashboardRole; mobile?: boolean }) {
  const pathname = usePathname();
  const { tickets } = useDemo();
  return (
    <nav
      className={mobile ? styles.bottomNavigation : styles.navigation}
      aria-label={mobile ? "پیمایش پایین صفحه" : "منوی اصلی پنل"}
    >
      {navigation.map(({ section, label, icon: Icon }) => {
        const href = routes.dashboard(role, section);
        return (
          <Link key={section} href={href} aria-current={pathname === href ? "page" : undefined}>
            <Icon size={21} strokeWidth={1.7} aria-hidden="true" />
            <span>{label}</span>
            {section === "tickets" && role === "manager" && (
              <small className={styles.navCount}>
                {tickets
                  .filter((ticket) => ticket.status !== "بسته شده")
                  .length.toLocaleString("fa-IR")}
              </small>
            )}
          </Link>
        );
      })}
    </nav>
  );
}

export function WorkspaceShell({
  role,
  children,
}: {
  role: DashboardRole;
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const { residentKind, setResidentKind, resident, hasSession } = useDemo();
  const manager = role === "manager";
  const [changingContext, setChangingContext] = useState(false);
  const name = manager ? building.manager : resident.name;
  const roleTitle = manager ? "مدیر ساختمان" : resident.role;
  const currentLabel =
    navigation.find((item) => routes.dashboard(role, item.section) === pathname)?.label || "خانه";
  function changeContext(value: string) {
    if (value === "manager") router.push(routes.dashboard("manager"));
    else {
      setResidentKind(value === "tenant" ? "tenant" : "owner");
      router.push(routes.dashboard("resident"));
    }
  }
  return (
    <div className={styles.workspace}>
      <aside className={styles.sidebar}>
        <div className={styles.sidebarBrand}>
          <Brand />
        </div>
        <div className={styles.sidebarCaption}>مدیریت یکپارچه ساختمان</div>
        <Navigation role={role} />
        <div className={styles.sidebarBottom}>
          <div className={styles.helpCard}>
            <CircleHelp size={22} aria-hidden="true" />
            <strong>هر روز، مدیریت ساده‌تر</strong>
            <p>همه‌چیز برای خانه‌ای منظم‌تر، در یک جا.</p>
          </div>
          <InstallApp />
          <LogoutButton hasSession={hasSession} />
        </div>
      </aside>
      <div className={styles.mainColumn}>
        <header className={styles.topbar}>
          <div className={styles.mobileBrand}>
            <Brand />
          </div>
          <div className={styles.buildingIdentity}>
            <span className={styles.buildingAvatar}>
              <Building2 size={26} aria-hidden="true" />
            </span>
            <div>
              <strong>{building.name}</strong>
              <p>
                <MapPin size={12} aria-hidden="true" />
                {building.address}
                <span className={styles.activeBuilding}>فعال</span>
              </p>
            </div>
          </div>
          <span className={styles.dateBadge}>
            <CalendarDays size={14} aria-hidden="true" />
            تاریخ آزمایشی · ۳۱ خرداد ۱۴۰۵
          </span>
          <div className={styles.headerActions}>
            <Link
              href={`${routes.dashboard(role, "building")}#notices`}
              className={styles.notificationButton}
              aria-label="اعلان‌های ساختمان"
            >
              <Bell size={21} aria-hidden="true" />
              <span />
            </Link>
            <Link
              href={routes.profile}
              className={styles.account}
              aria-label="مشاهده پروفایل حساب کاربری"
            >
              <span className={styles.avatar}>{manager ? "ع ک" : resident.initials}</span>
              <span>
                <strong>{name}</strong>
                <small>{roleTitle}</small>
              </span>
            </Link>
          </div>
        </header>
        <div className={styles.contextBar}>
          <div className={styles.breadcrumb}>
            <span>بالکن</span>
            <span>/</span>
            <strong>{currentLabel}</strong>
          </div>
          <div className={`${styles.contextSelector} min-w-0`}>
            <label htmlFor="dashboard-context">ساختمان و نقش فعال</label>
            {hasSession ? (
              <button
                id="dashboard-context"
                className="flex min-h-12 w-full min-w-0 items-center justify-between gap-3 rounded-xl border border-[var(--brand-border)] bg-slate-50 px-3 py-2 text-start text-brand md:w-auto md:bg-white"
                aria-label="تغییر ساختمان و نقش"
                onClick={() => setChangingContext(true)}
              >
                تغییر ساختمان و نقش
              </button>
            ) : (
              <div>
                <select
                  id="dashboard-context"
                  value={manager ? "manager" : residentKind}
                  onChange={(event) => changeContext(event.target.value)}
                >
                  <option value="manager">الماس — مدیر ساختمان</option>
                  <option value="owner">الماس — مالک واحد ۳</option>
                  <option value="tenant">الماس — مستأجر واحد ۵</option>
                </select>
                <ChevronDown size={14} aria-hidden="true" />
              </div>
            )}
          </div>
        </div>
        <main id="main-content" className={styles.content}>
          <div className={styles.demoNotice}>
            <span>نسخهٔ آزمایشی</span>
            <p>اطلاعات آزمایشی است؛ تغییرات فقط تا زمان بارگیری مجدد صفحه باقی می‌مانند.</p>
          </div>
          {children}
          <footer className={styles.workspaceFooter}>
            <span>بالکن؛ یک ساختمان، یک فضای مشترک.</span>
            <Link href={routes.demo}>بازگشت به دمو</Link>
          </footer>
        </main>
        <Navigation role={role} mobile />
        {changingContext && (
          <ContextSelectionDialog
            onSelected={() => setChangingContext(false)}
            onClose={() => setChangingContext(false)}
          />
        )}
      </div>
    </div>
  );
}
