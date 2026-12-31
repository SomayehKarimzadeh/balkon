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
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { InstallApp } from "@/features/pwa/install-app";
import { routes, type DashboardRole } from "@/config/routes";
import { building } from "../demo/demo-data";
import { useDemo } from "../demo/demo-context";
import { ContextSelectionDialog } from "@/features/auth/contexts/context-selection-dialog";
import { LogoutButton } from "@/features/auth/logout/logout-dialog";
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
      className={
        mobile
          ? "hidden max-[768px]:fixed max-[768px]:[inset-inline:0] max-[768px]:[bottom:0] max-[768px]:z-[30] max-[768px]:grid max-[768px]:grid-cols-[repeat(5,_minmax(0,_1fr))] max-[768px]:gap-[3px] max-[768px]:[padding:7px_8px_calc(7px_+_env(safe-area-inset-bottom))] max-[768px]:[background:var(--surface)] max-[768px]:[backdrop-filter:blur(12px)] max-[768px]:[border-top:1px_solid_var(--border)] max-[768px]:[box-shadow:0_-4px_20px_#16314f05] max-[768px]:[&_a]:min-h-[55px] max-[768px]:[&_a]:rounded-[10px] max-[768px]:[&_a]:flex max-[768px]:[&_a]:flex-col max-[768px]:[&_a]:items-center max-[768px]:[&_a]:justify-center max-[768px]:[&_a]:gap-1 max-[768px]:[&_a]:text-muted max-[768px]:[&_a]:text-[10px] max-[768px]:[&_a[aria-current=page]]:[background:var(--surface-soft)] max-[768px]:[&_a[aria-current=page]]:text-link max-[768px]:[&_a[aria-current=page]]:[font-weight:650] max-[768px]:[&_.ui-workspace-navCount]:hidden max-[360px]:px-1 max-[360px]:gap-[1px] max-[360px]:[&_a]:text-[9px]"
          : "flex flex-col gap-[7px] [&_a]:flex [&_a]:items-center [&_a]:gap-3 [&_a]:min-h-[49px] [&_a]:py-3 [&_a]:px-4 [&_a]:rounded-[10px] [&_a]:text-muted [&_a:hover]:[background:var(--surface-soft)] [&_a:hover]:text-link [&_a[aria-current=page]]:[background:var(--brand-soft)] [&_a[aria-current=page]]:text-link [&_a[aria-current=page]]:[font-weight:650] [&_a[aria-current=page]]:[box-shadow:inset_-3px_0_var(--brand)]"
      }
      aria-label={mobile ? "پیمایش پایین صفحه" : "منوی اصلی پنل"}
    >
      {navigation.map(({ section, label, icon: Icon }) => {
        const href = routes.dashboard(role, section);
        return (
          <Link key={section} href={href} aria-current={pathname === href ? "page" : undefined}>
            <Icon size={21} strokeWidth={1.7} aria-hidden="true" />
            <span>{label}</span>
            {section === "tickets" && role === "manager" && (
              <small className="ui-workspace-navCount ms-auto w-[23px] h-[23px] grid place-items-center rounded-[7px] [background:var(--surface-soft)] text-muted text-[10px]">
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
    <div className="[--page:var(--canvas)] [--border:var(--line)] [--secondary:var(--muted)] [--text:var(--ink)] [--positive:var(--success)] [--negative:var(--danger)] min-h-[100dvh] [background:var(--page)] text-ink text-[13px] [&_a]:text-[color:inherit] motion-reduce:[&_*]:transition-none! motion-reduce:[&_*]:scroll-auto! motion-reduce:[&_*::after]:transition-none! motion-reduce:[&_*::after]:scroll-auto!">
      <aside className="fixed [inset-block:0] [inset-inline-start:0] w-[224px] bg-surface [border-inline-end:1px_solid_var(--border)] [padding:28px_18px_22px] flex flex-col z-[25] overflow-y-auto max-[1280px]:w-[200px] max-[1280px]:px-[13px] max-[768px]:hidden">
        <div className="flex justify-center [&_.brand]:gap-[9px] [&_.brand-mark]:w-[34px] [&_.brand-mark]:h-[62px]">
          <Brand />
        </div>
        <div className="text-[color:var(--secondary)] text-center text-[10px] [margin:18px_0_25px] pt-5 [border-top:1px_solid_var(--border)]">
          مدیریت یکپارچه ساختمان
        </div>
        <Navigation role={role} />
        <div className="mt-auto pt-[50px] grid gap-4 text-muted text-[11px] [&_>_a]:flex [&_>_a]:items-center [&_>_a]:gap-2 [&_>_a]:px-2">
          <div className="[background:var(--surface-soft)] [border:1px_solid_var(--line)] rounded-[12px] py-[18px] px-[14px] text-warning grid gap-[9px] mb-[5px] [&_strong]:text-[11px] [&_strong]:text-ink [&_p]:text-[10px] [&_p]:text-muted [&_p]:leading-[2]">
            <CircleHelp size={22} aria-hidden="true" />
            <strong>هر روز، مدیریت ساده‌تر</strong>
            <p>همه‌چیز برای خانه‌ای منظم‌تر، در یک جا.</p>
          </div>
          <InstallApp />
          <LogoutButton hasSession={hasSession} />
        </div>
      </aside>
      <div className="ms-56 min-w-0 max-[1280px]:ms-50 max-[768px]:ms-0">
        <header className="bg-surface [border-bottom:1px_solid_var(--border)] min-h-[99px] py-5 px-[30px] flex items-center justify-between gap-4 max-[1280px]:px-[22px] max-[1024px]:py-[18px] max-[1024px]:px-5 max-[768px]:min-h-[83px] max-[768px]:py-3 max-[768px]:px-[18px] max-[360px]:px-[14px]">
          <div className="hidden max-[768px]:block max-[768px]:[&_.brand-mark]:w-[28px] max-[768px]:[&_.brand-mark]:h-[52px] max-[768px]:[&_.brand-name]:text-[25px] max-[768px]:[&_.brand-name_>_span]:text-[8px]">
            <Brand />
          </div>
          <div className="flex items-center gap-[13px] [&_strong]:text-[16px] [&_strong]:[font-weight:750] [&_p]:flex [&_p]:items-center [&_p]:flex-wrap [&_p]:gap-[5px] [&_p]:text-[10px] [&_p]:text-[color:var(--secondary)] [&_p]:mt-1 max-[1024px]:[&_strong]:text-[14px] max-[1024px]:[&_p]:max-w-[210px] max-[1024px]:[&_p]:text-[9px] max-[768px]:hidden">
            <span className="ui-workspace-buildingAvatar w-[49px] h-[49px] shrink-0 [background:var(--brand)] text-white rounded-[13px] grid place-items-center [box-shadow:0_4px_12px_#123b6318]">
              <Building2 size={26} aria-hidden="true" />
            </span>
            <div>
              <strong>{building.name}</strong>
              <p>
                <MapPin size={12} aria-hidden="true" />
                {building.address}
                <span className="rounded-[20px] py-[1px] px-[9px] [background:var(--surface-soft)] text-success text-[9px] ms-[5px]">
                  فعال
                </span>
              </p>
            </div>
          </div>
          <span className="inline-flex gap-[7px] items-center [background:var(--surface-soft)] rounded-[25px] py-[7px] px-3 text-muted text-[10px] whitespace-nowrap [&_small]:text-muted [&_small]:text-[8px] max-[1280px]:hidden">
            <CalendarDays size={14} aria-hidden="true" />
            تاریخ آزمایشی · ۳۱ خرداد ۱۴۰۵
          </span>
          <div className="flex items-center gap-[18px] max-[1024px]:gap-2 max-[768px]:gap-[9px]">
            <ThemeToggle />
            <Link
              href={`${routes.dashboard(role, "building")}#notices`}
              className="relative grid place-items-center w-[37px] h-[40px] text-muted! [&_>_span]:w-[6px] [&_>_span]:h-[6px] [&_>_span]:rounded-[50%] [&_>_span]:[background:#d26566] [&_>_span]:absolute [&_>_span]:[top:8px] [&_>_span]:[right:9px] [&_>_span]:[outline:2px_solid_white]"
              aria-label="اعلان‌های ساختمان"
            >
              <Bell size={21} aria-hidden="true" />
              <span />
            </Link>
            <Link
              href={routes.profile}
              className="flex items-center gap-[9px] [&_strong]:block [&_strong]:text-[11px] [&_strong]:[font-weight:650] [&_small]:block [&_small]:text-[9px] [&_small]:text-[color:var(--secondary)] max-[1024px]:[&_>_span:last-child]:hidden max-[768px]:[&_.ui-workspace-avatar]:w-[36px] max-[768px]:[&_.ui-workspace-avatar]:h-[36px] max-[768px]:[&_.ui-workspace-avatar]:text-[10px]"
              aria-label="مشاهده پروفایل حساب کاربری"
            >
              <span className="ui-workspace-avatar w-[39px] h-[39px] rounded-[50%] [background:var(--surface-soft)] text-link grid place-items-center text-[11px] [font-weight:650] shrink-0">
                {manager ? "ع ک" : resident.initials}
              </span>
              <span>
                <strong>{name}</strong>
                <small>{roleTitle}</small>
              </span>
            </Link>
          </div>
        </header>
        <div className="flex items-center justify-between gap-4 [padding:16px_30px_0] max-w-[1600px] mx-auto max-[1280px]:px-[22px] max-[768px]:bg-surface max-[768px]:[padding:0_18px_15px] max-[768px]:[border-bottom:1px_solid_var(--border)] max-[360px]:px-[14px]">
          <div className="flex gap-[10px] text-[10px] text-muted [&_strong]:text-muted [&_strong]:font-medium max-[768px]:hidden">
            <span>بالکن</span>
            <span>/</span>
            <strong>{currentLabel}</strong>
          </div>
          <div className="flex items-center gap-[10px] [&_label]:text-[10px] [&_label]:text-muted [&_>_div]:relative [&_select]:[appearance:none] [&_select]:bg-surface [&_select]:text-link [&_select]:[border:1px_solid_var(--border)] [&_select]:rounded-[8px] [&_select]:pt-[7px] [&_select]:ps-3 [&_select]:pb-[7px] [&_select]:pe-[31px] [&_select]:min-h-[37px] [&_select]:[font:inherit] [&_select]:text-[11px] [&_select]:cursor-pointer [&_svg]:absolute [&_svg]:[inset-inline-end:10px] [&_svg]:[top:12px] [&_svg]:[pointer-events:none] max-[768px]:block max-[768px]:w-full max-[768px]:[&_label]:block max-[768px]:[&_label]:mb-[5px] max-[768px]:[&_label]:text-[10px] max-[768px]:[&_select]:w-full max-[768px]:[&_select]:[background:var(--surface-soft)] max-[768px]:[&_select]:min-h-[43px] max-[768px]:[&_select]:text-[12px] max-[768px]:[&_svg]:[top:15px] min-w-0">
            <label htmlFor="dashboard-context">ساختمان و نقش فعال</label>
            {hasSession ? (
              <button
                id="dashboard-context"
                className="flex min-h-12 w-full min-w-0 items-center justify-between gap-3 rounded-xl border border-[var(--brand-border)] bg-soft px-3 py-2 text-start text-link md:w-auto md:bg-surface"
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
        <main
          id="main-content"
          className="max-w-[1600px] [padding:16px_30px_24px] mx-auto max-[1280px]:px-[22px] max-[768px]:[padding:17px_16px_calc(100px_+_env(safe-area-inset-bottom))] max-[360px]:px-3"
        >
          <div className="flex items-center gap-[10px] text-muted text-[10px] mb-[22px] [&_>_span]:whitespace-nowrap [&_>_span]:[background:var(--surface-soft)] [&_>_span]:text-muted [&_>_span]:rounded-[5px] [&_>_span]:py-[2px] [&_>_span]:px-[7px] [&_>_span]:text-[9px] max-[768px]:items-start max-[768px]:text-[9px] max-[768px]:mb-[19px] max-[768px]:leading-[1.9] max-[768px]:gap-[7px] max-[768px]:[&_>_span]:text-[8px]">
            <span>نسخهٔ آزمایشی</span>
            <p>اطلاعات آزمایشی است؛ تغییرات فقط تا زمان بارگیری مجدد صفحه باقی می‌مانند.</p>
          </div>
          {children}
          <footer className="flex items-center justify-between gap-3 mt-[30px] [border-top:1px_solid_var(--border)] pt-[17px] text-muted text-[9px] [&_a]:text-muted max-[768px]:mt-[25px] max-[768px]:flex-wrap max-[768px]:text-[8px]">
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
