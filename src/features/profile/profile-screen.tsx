"use client";
import { useState } from "react";
import Link from "next/link";
import { ArrowRight, CircleAlert, LoaderCircle, RefreshCw, ShieldCheck } from "lucide-react";
import { routes } from "@/config/routes";
import { useProfile } from "@/hooks/use-profile";
import { LogoutButton } from "@/features/auth/logout/logout-dialog";
import { ApiError } from "@/services/api-error";
import type { UserProfile } from "@/types/profile";
import { displayDate } from "@/lib/display-date";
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
    <div className="min-w-0 p-3 rounded-[10px] [background:var(--brand-soft)] [&_dt]:text-muted [&_dt]:text-[12px] [&_dd]:[margin:6px_0_0] [&_dd]:text-[14px] [&_dd]:[font-weight:550] [&_dd]:[overflow-wrap:anywhere]">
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
    <div className="grid place-items-center shrink-0 w-[76px] h-[76px] rounded-[22px] overflow-hidden [background:var(--brand-soft)] text-link text-[26px] [font-weight:750] [&_img]:w-full [&_img]:h-full [&_img]:[object-fit:cover] max-[701px]:w-[60px] max-[701px]:h-[60px] max-[701px]:rounded-[16px]">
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
    <div className="flex flex-wrap gap-[6px] mt-[6px] [&_span]:rounded-[8px] [&_span]:py-[3px] [&_span]:px-[10px] [&_span]:text-link [&_span]:[background:var(--brand-soft)] [&_span]:text-[12px] [&_span]:[overflow-wrap:anywhere]">
      {roles.map((role, index) => (
        <span key={`${role}-${index}`}>{role}</span>
      ))}
    </div>
  ) : (
    <p className="ui-profile-muted text-muted text-[13px] [overflow-wrap:anywhere]">ثبت نشده</p>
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
      <section
        className="flex items-center flex-wrap gap-5 p-6 rounded-[18px] [background:linear-gradient(115deg,_#123f62,_var(--brand-deep)_75%)] text-white mb-5 max-[701px]:gap-[14px] max-[701px]:p-[18px]"
        aria-label="خلاصه حساب کاربری"
      >
        <ProfileAvatar profile={profile} />
        <div className="flex-1 min-w-0 [overflow-wrap:anywhere] [&_h2]:text-[22px] [&_h2]:[font-weight:750] [&_p]:text-right [&_p]:text-[color:#d7e1ed] [&_p]:text-[13px] [&_.ui-profile-muted]:text-right [&_.ui-profile-muted]:text-[color:#d7e1ed] [&_.ui-profile-muted]:text-[13px]">
          <h2>{name}</h2>
          <p dir="ltr">{profile.mobile}</p>
          <RoleList roles={profile.roles} />
        </div>
        <span className="inline-flex gap-2 items-center text-[color:#d7e1ed] text-[12px] max-[701px]:w-full">
          <ShieldCheck size={18} /> وارد حساب شده‌اید
        </span>
      </section>
      <div className="grid grid-cols-[repeat(2,_minmax(0,_1fr))] gap-[18px] max-[701px]:grid-cols-[minmax(0,_1fr)]">
        <section className="min-w-0 rounded-[16px] [border:1px_solid_var(--line)] bg-surface p-[22px] [&_h2]:text-[17px] [&_h2]:[font-weight:750] [&_h2]:mb-[18px] [&_h2]:text-link max-[701px]:p-4">
          <h2>اطلاعات هویتی</h2>
          <dl className="grid grid-cols-[repeat(2,_minmax(0,_1fr))] gap-3 m-0 max-[381px]:grid-cols-[minmax(0,_1fr)]">
            <ProfileField label="نام" value={profile.firstName} />
            <ProfileField label="نام خانوادگی" value={profile.lastName} />
            <ProfileField label="کد ملی" value={profile.nationalCode} ltr />
            <ProfileField
              label="تاریخ تولد"
              value={profile.birthDate ? displayDate(profile.birthDate) : null}
            />
            <ProfileField label="جنسیت (کد ثبت‌شده)" value={profile.gender} />
            <ProfileField label="شناسه کاربری" value={profile.id} ltr />
          </dl>
        </section>
        <section className="min-w-0 rounded-[16px] [border:1px_solid_var(--line)] bg-surface p-[22px] [&_h2]:text-[17px] [&_h2]:[font-weight:750] [&_h2]:mb-[18px] [&_h2]:text-link max-[701px]:p-4">
          <h2>اطلاعات تماس</h2>
          <dl className="grid grid-cols-[repeat(2,_minmax(0,_1fr))] gap-3 m-0 max-[381px]:grid-cols-[minmax(0,_1fr)]">
            <ProfileField label="شماره موبایل اصلی" value={profile.mobile} ltr />
            <ProfileField label="شماره موبایل دوم" value={profile.mobile2} ltr />
            <ProfileField label="تلفن ثابت" value={profile.phone} ltr />
            <ProfileField label="ایمیل" value={profile.email} ltr />
          </dl>
        </section>
        <section className="min-w-0 rounded-[16px] [border:1px_solid_var(--line)] bg-surface p-[22px] [&_h2]:text-[17px] [&_h2]:[font-weight:750] [&_h2]:mb-[18px] [&_h2]:text-link max-[701px]:p-4">
          <h2>نقش‌ها و وضعیت حساب</h2>
          <div className="[&_h3]:text-muted [&_h3]:text-[12px] mb-[15px]">
            <h3>نقش‌های اصلی</h3>
            <RoleList roles={profile.roles} />
          </div>
          <div className="[&_h3]:text-muted [&_h3]:text-[12px] mb-[15px]">
            <h3>سایر نقش‌ها</h3>
            <RoleList roles={profile.roles2} />
          </div>
          <dl className="grid grid-cols-[repeat(2,_minmax(0,_1fr))] gap-3 m-0 max-[381px]:grid-cols-[minmax(0,_1fr)]">
            <ProfileField label="وضعیت حساب (کد ثبت‌شده)" value={profile.status} />
          </dl>
        </section>
        <section className="min-w-0 rounded-[16px] [border:1px_solid_var(--line)] bg-surface p-[22px] [&_h2]:text-[17px] [&_h2]:[font-weight:750] [&_h2]:mb-[18px] [&_h2]:text-link max-[701px]:p-4">
          <h2>توضیحات و تنظیمات</h2>
          <p className="text-muted text-[13px] [overflow-wrap:anywhere] [white-space:pre-wrap]">
            {display(profile.description)}
          </p>
          <details className="mt-4 [border-top:1px_solid_var(--line)] pt-3 [&_summary]:text-link [&_summary]:[font-weight:650] [&_summary]:text-[13px] [&_pre]:[white-space:pre-wrap] [&_pre]:[overflow-wrap:anywhere] [&_pre]:max-h-[280px] [&_pre]:overflow-auto [&_pre]:text-[12px] [&_pre]:p-3 [&_pre]:[background:var(--brand-soft)] [&_pre]:rounded-[8px]">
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
    <main
      id="main-content"
      className="ui-public-container w-[min(1200px,_calc(100%_-_96px))] mx-auto max-[1101px]:w-[calc(100%_-_64px)] max-[801px]:w-[calc(100%_-_40px)] max-[521px]:w-[calc(100%_-_36px)] [padding-block:36px_64px] max-w-[1000px] max-[701px]:[padding-block:24px_40px]"
    >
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
              className="ms-auto inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-xl border border-[var(--brand-border)] bg-surface px-2 text-[13px]! font-semibold! text-link shadow-sm transition hover:border-brand hover:bg-soft active:scale-[0.98] disabled:cursor-wait disabled:opacity-60 sm:px-4"
              aria-label="به‌روزرسانی اطلاعات"
              title="به‌روزرسانی اطلاعات"
              aria-busy={profile.isFetching}
              onClick={() => profile.refetch()}
              disabled={profile.isFetching}
            >
              <RefreshCw
                size={17}
                aria-hidden="true"
                className={
                  profile.isFetching ? "animate-spin motion-reduce:animate-none" : undefined
                }
              />
              <span className="hidden sm:inline">
                {profile.isFetching ? "در حال به‌روزرسانی…" : "به‌روزرسانی اطلاعات"}
              </span>
            </button>
            <LogoutButton
              compact
              className="min-h-11 shrink-0 justify-center! gap-1! rounded-xl border! border-solid! border-line! bg-danger-soft! px-3! text-[13px]! font-semibold! text-danger! shadow-sm transition hover:border-line! hover:bg-danger-soft! active:scale-[0.98] sm:px-4!"
            />
          </>
        )}
      </div>
      <div className="mb-4 [&_h1]:text-[clamp(24px,_3vw,_34px)] [&_h1]:font-extrabold [&_p]:text-muted [&_p]:text-[14px]">
        <h1>حساب کاربری من</h1>
        <p>مشخصات و راه‌های ارتباطی شما در بالکن</p>
      </div>
      {profile.isPending ? (
        <div
          className="grid [justify-items:center] text-center gap-3 min-h-[260px] [align-content:center] p-6 [border:1px_solid_var(--line)] rounded-[16px] text-link [&_h2]:text-[19px] [&_h2]:font-bold [&_p]:text-muted [&_p]:max-w-[420px] [&_p]:text-[14px]"
          role="status"
        >
          <LoaderCircle size={30} className="animate-spin motion-reduce:animate-none" />
          <h2>در حال دریافت اطلاعات حساب…</h2>
          <p>لطفاً کمی صبر کنید.</p>
        </div>
      ) : profile.isError ? (
        <div
          className="grid [justify-items:center] text-center gap-3 min-h-[260px] [align-content:center] p-6 [border:1px_solid_var(--line)] rounded-[16px] text-link [&_h2]:text-[19px] [&_h2]:font-bold [&_p]:text-muted [&_p]:max-w-[420px] [&_p]:text-[14px]"
          role="alert"
        >
          <CircleAlert size={32} />
          <h2>{unauthorized ? "ورود به حساب لازم است" : "اطلاعات حساب در دسترس نیست"}</h2>
          <p>{profile.error.message}</p>
          {unauthorized ? (
            <Link
              href={`${routes.login}?mode=live`}
              className="inline-flex items-center justify-center gap-[9px] min-h-[44px] py-[10px] px-[18px] [border:1px_solid_var(--brand-border)] rounded-[10px] text-[13px] [font-weight:650] [background:var(--brand)] text-white [border-color:var(--brand)] [&:disabled]:opacity-[0.6] [&:disabled]:cursor-wait"
            >
              ورود به حساب کاربری
            </Link>
          ) : (
            <button
              className="inline-flex items-center justify-center gap-[9px] min-h-[44px] py-[10px] px-[18px] [border:1px_solid_var(--brand-border)] rounded-[10px] text-[13px] [font-weight:650] [background:var(--brand)] text-white [border-color:var(--brand)] [&:disabled]:opacity-[0.6] [&:disabled]:cursor-wait"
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
