"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, CircleAlert, LoaderCircle, RefreshCw, ShieldCheck } from "lucide-react";
import { routes } from "@/config/routes";
import { useProfile } from "@/hooks/use-profile";
import { LogoutButton } from "@/features/auth/logout-dialog";
import { ApiError } from "@/services/api-error";
import type { UserProfile } from "@/types/profile";
import styles from "./profile.module.css";

function display(value: string | number | null | undefined) {
  return value == null || value === "" ? "ثبت نشده" : String(value);
}

function ProfileField({
  label,
  value,
  ltr = false,
}: {
  label: string;
  value: string | number | null;
  ltr?: boolean;
}) {
  return (
    <div className={styles.field}>
      <dt>{label}</dt>
      <dd>
        <bdi dir={ltr && value != null && value !== "" ? "ltr" : "auto"}>{display(value)}</bdi>
      </dd>
    </div>
  );
}

function ProfileAvatar({ profile }: { profile: UserProfile }) {
  const [failedUrl, setFailedUrl] = useState<string>();
  const url = profile.avatarUrl;
  const safeUrl = url && (/^https:\/\//i.test(url) || /^\/(?!\/)/.test(url)) ? url : null;
  if (!safeUrl || failedUrl === safeUrl) return null;
  return (
    <div className={styles.avatar}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={safeUrl}
        alt="تصویر پروفایل"
        referrerPolicy="no-referrer"
        onError={() => setFailedUrl(safeUrl)}
      />
    </div>
  );
}

function RoleList({ roles }: { roles: string[] }) {
  return roles.length ? (
    <div className={styles.roles}>
      {roles.map((role, index) => (
        <span key={`${role}-${index}`}>{role}</span>
      ))}
    </div>
  ) : (
    <p className={styles.muted}>ثبت نشده</p>
  );
}

function Settings({ value }: { value: unknown }) {
  let settings = value;
  if (typeof settings === "string") {
    try {
      settings = JSON.parse(settings);
    } catch {
      return <p>تنظیمات قابل نمایش نیست.</p>;
    }
  }
  if (!settings || typeof settings !== "object") return <p>تنظیماتی ثبت نشده است.</p>;
  const lang = "language" in settings ? settings.language : null;
  const label =
    typeof lang === "string"
      ? new Map([
          ["fa", "فارسی"],
          ["en", "انگلیسی"],
          ["ar", "عربی"],
        ]).get(lang.toLowerCase().split("-")[0])
      : undefined;
  return (
    <p className="mt-2 text-sm">
      {label ? "زبان حساب · " + label : "تنظیماتی برای نمایش وجود ندارد."}
    </p>
  );
}
function ProfileDetails({ profile }: { profile: UserProfile }) {
  const name = [profile.firstName, profile.lastName].filter(Boolean).join(" ") || "کاربر بالکن";
  return (
    <>
      <section className={styles.identity} aria-label="خلاصه حساب کاربری">
        <ProfileAvatar profile={profile} />
        <div className={styles.identityText}>
          <h2>{name}</h2>
          <p dir="ltr">{profile.mobile}</p>
          <RoleList roles={profile.roles} />
        </div>
        <span className={styles.accountBadge}>
          <ShieldCheck size={18} /> وارد حساب شده‌اید
        </span>
      </section>
      <div className={styles.columns}>
        <section className={styles.card}>
          <h2>اطلاعات هویتی</h2>
          <dl className={styles.fields}>
            <ProfileField label="نام" value={profile.firstName} />
            <ProfileField label="نام خانوادگی" value={profile.lastName} />
            <ProfileField label="کد ملی" value={profile.nationalCode} ltr />
            <ProfileField label="تاریخ تولد" value={profile.birthDate} ltr />
            <ProfileField label="جنسیت (کد ثبت‌شده)" value={profile.gender} />
            <ProfileField label="شناسه کاربری" value={profile.id} ltr />
          </dl>
        </section>
        <section className={styles.card}>
          <h2>اطلاعات تماس</h2>
          <dl className={styles.fields}>
            <ProfileField label="شماره موبایل اصلی" value={profile.mobile} ltr />
            <ProfileField label="شماره موبایل دوم" value={profile.mobile2} ltr />
            <ProfileField label="تلفن ثابت" value={profile.phone} ltr />
            <ProfileField label="ایمیل" value={profile.email} ltr />
          </dl>
        </section>
        <section className={styles.card}>
          <h2>نقش‌ها و وضعیت حساب</h2>
          <div className={styles.roleGroup}>
            <h3>نقش‌های اصلی</h3>
            <RoleList roles={profile.roles} />
          </div>
          <div className={styles.roleGroup}>
            <h3>سایر نقش‌ها</h3>
            <RoleList roles={profile.roles2} />
          </div>
          <dl className={styles.fields}>
            <ProfileField label="وضعیت حساب (کد ثبت‌شده)" value={profile.status} />
          </dl>
        </section>
        <section className={styles.card}>
          <h2>توضیحات و تنظیمات</h2>
          <p className={styles.description}>{display(profile.description)}</p>
          <details className={styles.settings}>
            <summary>تنظیمات فعلی حساب</summary>
            <Settings value={profile.settingsJson} />
          </details>
        </section>
      </div>
    </>
  );
}

export function ProfileScreen() {
  const profile = useProfile();
  const unauthorized = profile.error instanceof ApiError && profile.error.status === 401;
  return (
    <main id="main-content" className={`container ${styles.page}`}>
      <div
        role="group"
        aria-label="عملیات حساب"
        className="mb-5 flex items-center gap-2 sm:mb-6 sm:gap-3"
      >
        <Link
          href={routes.login + "?mode=live"}
          aria-label="بازگشت به داشبورد"
          className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl border border-brand bg-brand px-3 text-[13px] font-semibold text-white shadow-sm transition hover:bg-[var(--brand-hover)] active:scale-[0.98] sm:px-4"
        >
          <ArrowRight size={17} aria-hidden="true" />
          <span className="max-[380px]:hidden">بازگشت به داشبورد</span>
          <span className="min-[381px]:hidden">داشبورد</span>
        </Link>
        {profile.data && !profile.isError && (
          <>
            <button
              type="button"
              className="ms-auto inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-xl border border-[var(--brand-border)] bg-white px-2 text-[13px]! font-semibold! text-brand shadow-sm transition hover:border-brand hover:bg-slate-50 active:scale-[0.98] disabled:cursor-wait disabled:opacity-60 sm:px-4"
              aria-label="به‌روزرسانی اطلاعات"
              title="به‌روزرسانی اطلاعات"
              aria-busy={profile.isFetching}
              onClick={() => profile.refetch()}
              disabled={profile.isFetching}
            >
              <RefreshCw
                size={17}
                aria-hidden="true"
                className={profile.isFetching ? styles.spinner : undefined}
              />
              <span className="hidden sm:inline">
                {profile.isFetching ? "در حال به‌روزرسانی…" : "به‌روزرسانی اطلاعات"}
              </span>
            </button>
            <LogoutButton
              compact
              className="min-h-11 shrink-0 justify-center! gap-1! rounded-xl border! border-solid! border-red-200! bg-red-50! px-3! text-[13px]! font-semibold! text-red-700! shadow-sm transition hover:border-red-300! hover:bg-red-100! active:scale-[0.98] sm:px-4!"
            />
          </>
        )}
      </div>
      <div className={styles.heading}>
        <h1>حساب کاربری من</h1>
        <p>مشخصات و راه‌های ارتباطی شما در بالکن</p>
      </div>
      {profile.isPending ? (
        <div className={styles.empty} role="status">
          <LoaderCircle size={30} className={styles.spinner} />
          <h2>در حال دریافت اطلاعات حساب…</h2>
          <p>لطفاً کمی صبر کنید.</p>
        </div>
      ) : profile.isError ? (
        <div className={styles.empty} role="alert">
          <CircleAlert size={32} />
          <h2>{unauthorized ? "ورود به حساب لازم است" : "اطلاعات حساب در دسترس نیست"}</h2>
          <p>{profile.error.message}</p>
          {unauthorized ? (
            <Link href={`${routes.login}?mode=live`} className={styles.primary}>
              ورود به حساب کاربری
            </Link>
          ) : (
            <button
              className={styles.primary}
              onClick={() => profile.refetch()}
              disabled={profile.isFetching}
            >
              <RefreshCw size={17} /> تلاش مجدد
            </button>
          )}
        </div>
      ) : profile.data ? (
        <ProfileDetails profile={profile.data} />
      ) : null}
    </main>
  );
}
