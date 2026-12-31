"use client";
import { useState } from "react";
import Link from "next/link";
import { Bell, Building2, Globe2, Settings2, UserRound } from "lucide-react";
import { LogoutButton } from "@/features/auth/logout/logout-dialog";
import { routes, type DashboardRole } from "@/config/routes";
import { InstallApp } from "@/features/pwa/install-app";
import { useDemo } from "../demo/demo-context";
import { building } from "../demo/demo-data";
import { Disclosure } from "../shared/disclosure";
import { PageHeading, Pill, SectionHeading } from "../shared/ui";
export function MoreScreen({ role }: { role: DashboardRole }) {
  const { resident, hasSession } = useDemo();
  const manager = role === "manager";
  const [notifications, setNotifications] = useState(true);
  function focusContext() {
    const selector = document.getElementById("dashboard-context");
    selector?.scrollIntoView({ block: "center", behavior: "instant" });
    selector?.focus();
  }
  return (
    <>
      <PageHeading title="بیشتر" subtitle="حساب کاربری و تنظیمات" />
      <Link
        href={routes.home}
        className="inline-flex min-h-12 items-center gap-2 rounded-xl border border-line bg-surface px-4 text-base font-semibold text-link hover:bg-soft focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-brand"
      >
        <Globe2 size={20} aria-hidden="true" /> مشاهده سایت
      </Link>
      <div className="[&_>_*]:min-w-0 grid grid-cols-[1.2fr_1fr] gap-5 [align-items:start] max-[1024px]:grid-cols-[1fr]">
        <div className="[&_>_*]:min-w-0 grid gap-[17px]">
          <div className="flex items-center gap-[15px] bg-surface [border:1px_solid_var(--border)] rounded-[14px] p-[23px] [&_.ui-workspace-avatar]:w-[56px] [&_.ui-workspace-avatar]:h-[56px] [&_.ui-workspace-avatar]:text-[17px] [&_h2]:text-[17px] [&_h2]:font-bold [&_p]:text-[color:var(--secondary)] [&_p]:text-[11px] [&_.ui-workspace-pill]:ms-auto max-[768px]:p-[18px]">
            <span className="ui-workspace-avatar w-[39px] h-[39px] rounded-[50%] [background:var(--surface-soft)] text-link grid place-items-center text-[11px] [font-weight:650] shrink-0">
              {manager ? "ع ک" : resident.initials}
            </span>
            <div>
              <h2>{manager ? building.manager : resident.name}</h2>
              <p>{manager ? "مدیر ساختمان" : resident.role}</p>
            </div>
            <Pill tone="green">فعال</Pill>
          </div>
          <div className="bg-surface [border:1px_solid_var(--border)] rounded-[13px] overflow-hidden [&_>_.ui-workspace-row]:px-[17px]">
            <Disclosure title="پروفایل من" description="مشخصات حساب کاربری" icon={UserRound}>
              <Link
                href={routes.profile}
                className="inline-flex items-center gap-[3px] whitespace-nowrap text-muted! text-[9px]"
              >
                مشاهده پروفایل حساب کاربری
              </Link>
              <p>مشاهده مشخصات واقعی حساب پس از ورود به سامانه</p>
            </Disclosure>
            <div className="ui-workspace-row flex justify-between items-center gap-3 py-[15px] px-0 [border-bottom:1px_solid_var(--line)] [&:last-child]:[border-bottom:0] [&_strong]:text-[12px] [&_strong]:font-semibold [&_p]:block [&_p]:text-[10px] [&_p]:text-[color:var(--secondary)] [&_p]:mt-[3px] [&_small]:block [&_small]:text-[10px] [&_small]:text-[color:var(--secondary)] [&_small]:mt-[3px]">
              <div>
                <strong>تغییر ساختمان و نقش</strong>
                <p>مدیر، مالک یا مستأجر ساختمان الماس</p>
              </div>
              <button
                className="min-h-[41px] rounded-[9px] py-[9px] px-4 inline-flex items-center justify-center gap-[7px] [font:inherit] text-[11px] [font-weight:550] cursor-pointer text-link! [border:1px_solid_var(--border)] bg-surface [&:hover]:[background:var(--brand-soft)] [&:disabled]:opacity-[0.45] [&:disabled]:cursor-not-allowed"
                onClick={focusContext}
              >
                انتخاب
              </button>
            </div>
            {manager && (
              <Disclosure title="اشتراک ساختمان" description="امکانات و وضعیت پلن" icon={Building2}>
                <p>اشتراک نمونه فعال است.</p>
                <p>مدیریت ساختمان، رابط مالی و درخواست‌ها در پیش‌نمایش در دسترس هستند.</p>
              </Disclosure>
            )}
            <Disclosure
              title="تنظیمات حساب"
              description="تنظیمات نمایش و اعلان‌ها"
              icon={Settings2}
            >
              <label className="ui-workspace-row flex justify-between items-center gap-3 py-[15px] px-0 [border-bottom:1px_solid_var(--line)] [&:last-child]:[border-bottom:0] [&_strong]:text-[12px] [&_strong]:font-semibold [&_p]:block [&_p]:text-[10px] [&_p]:text-[color:var(--secondary)] [&_p]:mt-[3px] [&_small]:block [&_small]:text-[10px] [&_small]:text-[color:var(--secondary)] [&_small]:mt-[3px]">
                <span>اعلان‌های داخل برنامه (نمایشی)</span>
                <input
                  type="checkbox"
                  checked={notifications}
                  onChange={(event) => setNotifications(event.target.checked)}
                />
              </label>
              <p>
                مشخصات فعلی در پروفایل نمایش داده می‌شود. تغییر اطلاعات به API ویرایش پروفایل نیاز
                دارد.
              </p>
            </Disclosure>
          </div>
        </div>
        <div>
          <SectionHeading title="همیشه در دسترس" />
          <div className="bg-surface [border:1px_solid_var(--border)] rounded-[13px] overflow-hidden [&_>_.ui-workspace-row]:px-[17px]">
            <Disclosure
              title="نصب بالکن روی دستگاه"
              description="دسترسی سریع‌تر مانند یک اپلیکیشن"
              icon={Bell}
            >
              <p>بالکن را روی صفحهٔ اصلی دستگاه خود نصب کنید.</p>
              <InstallApp />
            </Disclosure>
            <div className="ui-workspace-row flex justify-between items-center gap-3 py-[15px] px-0 [border-bottom:1px_solid_var(--line)] [&:last-child]:[border-bottom:0] [&_strong]:text-[12px] [&_strong]:font-semibold [&_p]:block [&_p]:text-[10px] [&_p]:text-[color:var(--secondary)] [&_p]:mt-[3px] [&_small]:block [&_small]:text-[10px] [&_small]:text-[color:var(--secondary)] [&_small]:mt-[3px]">
              <div>
                <strong>دربارهٔ این نسخه</strong>
                <p>پیش‌نمایش رابط بالکن · اطلاعات نمونه</p>
              </div>
              <Pill tone="gold">نسخه ۰٫۱</Pill>
            </div>
            <div className="ui-workspace-row flex justify-between items-center gap-3 py-[15px] px-0 [border-bottom:1px_solid_var(--line)] [&:last-child]:[border-bottom:0] [&_strong]:text-[12px] [&_strong]:font-semibold [&_p]:block [&_p]:text-[10px] [&_p]:text-[color:var(--secondary)] [&_p]:mt-[3px] [&_small]:block [&_small]:text-[10px] [&_small]:text-[color:var(--secondary)] [&_small]:mt-[3px]">
              <LogoutButton hasSession={hasSession} />
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
