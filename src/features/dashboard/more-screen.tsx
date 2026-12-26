"use client";
import { useState } from "react";
import Link from "next/link";
import { Bell, Building2, Settings2, UserRound } from "lucide-react";
import { LogoutButton } from "@/features/auth/logout-dialog";
import { routes, type DashboardRole } from "@/config/routes";
import { InstallApp } from "@/features/pwa/install-app";
import { useDemo } from "./demo-context";
import { building } from "./demo-data";
import { Disclosure } from "./disclosure";
import { PageHeading, Pill, SectionHeading } from "./ui";
import styles from "./workspace.module.css";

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
      <div className={styles.twoColumns}>
        <div className={styles.stack}>
          <div className={styles.profileCard}>
            <span className={styles.avatar}>{manager ? "ع ک" : resident.initials}</span>
            <div>
              <h2>{manager ? building.manager : resident.name}</h2>
              <p>{manager ? "مدیر ساختمان" : resident.role}</p>
            </div>
            <Pill tone="green">فعال</Pill>
          </div>
          <div className={styles.list}>
            <Disclosure title="پروفایل من" description="مشخصات حساب کاربری" icon={UserRound}>
              <Link href={routes.profile} className={styles.moreLink}>
                مشاهده پروفایل حساب کاربری
              </Link>
              <p>مشاهده مشخصات واقعی حساب پس از ورود به سامانه</p>
            </Disclosure>
            <div className={styles.row}>
              <div>
                <strong>تغییر ساختمان و نقش</strong>
                <p>مدیر، مالک یا مستأجر ساختمان الماس</p>
              </div>
              <button className={styles.secondaryButton} onClick={focusContext}>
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
              <label className={styles.row}>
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
          <div className={styles.list}>
            <Disclosure
              title="نصب بالکن روی دستگاه"
              description="دسترسی سریع‌تر مانند یک اپلیکیشن"
              icon={Bell}
            >
              <p>بالکن را روی صفحهٔ اصلی دستگاه خود نصب کنید.</p>
              <InstallApp />
            </Disclosure>
            <div className={styles.row}>
              <div>
                <strong>دربارهٔ این نسخه</strong>
                <p>پیش‌نمایش رابط بالکن · اطلاعات نمونه</p>
              </div>
              <Pill tone="gold">نسخه ۰٫۱</Pill>
            </div>
            <div className={styles.row}>
              <LogoutButton hasSession={hasSession} />
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
