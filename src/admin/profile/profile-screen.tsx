import {
  CircleCheck,
  Mail,
  ShieldCheck,
  UserRound,
  ContactRound,
  KeyRound,
  type LucideIcon,
} from "lucide-react";
import { displayDate } from "@/lib/display-date";
import type { AdminProfile } from "./types";

function profileDate(value: string | null) {
  if (!value) return null;
  const day = value.split(/[T ]/)[0];
  return /^\d{4}-\d{2}-\d{2}$/.test(day) && Number.isFinite(Date.parse(day))
    ? displayDate(day)
    : null;
}

function DetailsCard({
  title,
  items,
  icon: Icon = UserRound,
  twoColumns = false,
}: {
  title: string;
  items: [string, string | null][];
  icon?: LucideIcon;
  twoColumns?: boolean;
}) {
  const visible = items.filter((item): item is [string, string] => item[1] !== null);
  if (!visible.length) return null;
  return (
    <section
      aria-label={title}
      className="min-w-0 overflow-hidden rounded-2xl border border-line bg-surface p-4 shadow-sm sm:p-5"
    >
      <h2 className="mb-4 flex items-center gap-2 border-b border-line pb-4 text-base! font-bold">
        <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-info-soft text-link">
          <Icon size={20} aria-hidden="true" />
        </span>
        {title}
      </h2>
      <dl className={`grid gap-3 ${twoColumns ? "sm:grid-cols-2" : ""}`}>
        {visible.map(([label, value]) => (
          <div
            key={label}
            className="grid min-w-0 content-start gap-2 rounded-xl border border-line/60 bg-soft/60 px-4 py-3"
          >
            <dt className="text-sm text-muted">{label}</dt>
            <dd className="min-w-0 text-base font-semibold text-ink [overflow-wrap:anywhere]">
              <bdi>{value}</bdi>
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

export function AdminProfileScreen({ profile }: { profile: AdminProfile }) {
  return (
    <>
      <h1 className="text-2xl font-extrabold">پروفایل ادمین</h1>
      <section className="grid min-w-0 grid-cols-[64px_minmax(0,1fr)] items-center gap-4 rounded-2xl border border-line bg-linear-to-l from-info-soft/60 via-surface to-surface p-5 shadow-sm sm:flex sm:flex-wrap sm:p-6">
        <span className="grid size-16 shrink-0 place-items-center rounded-2xl bg-info-soft text-link">
          <UserRound size={34} aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="text-xl! font-extrabold [overflow-wrap:anywhere]">
            {profile.displayName}
          </h2>
          {profile.email && (
            <p className="mt-1 inline-flex max-w-full items-center gap-2 text-sm text-muted">
              <Mail size={16} className="shrink-0" aria-hidden="true" />
              <bdi className="[overflow-wrap:anywhere]">{profile.email}</bdi>
            </p>
          )}
        </div>
        <span className="col-span-2 inline-flex items-center gap-2 justify-self-start rounded-full bg-success-soft px-3 py-1.5 text-sm font-semibold text-success">
          <CircleCheck size={17} aria-hidden="true" /> حساب فعال
        </span>
      </section>
      <div className="grid min-w-0 items-start gap-4 md:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
        <div className="grid min-w-0 gap-4">
          <DetailsCard
            title="اطلاعات شخصی"
            twoColumns
            items={[
              ["نام", profile.firstName],
              ["نام خانوادگی", profile.lastName],
              ["کد ملی", profile.nationalCode],
              ["جنسیت", profile.genderLabel],
              ["تاریخ تولد", profileDate(profile.birthDate)],
            ]}
          />
          <DetailsCard
            title="اطلاعات حساب"
            icon={KeyRound}
            twoColumns
            items={[
              ["نام کاربری", profile.username],
              ["تاریخ ایجاد حساب", profileDate(profile.createdAt)],
              ["آخرین ورود", profileDate(profile.lastLoginAt)],
            ]}
          />
          {profile.description && (
            <DetailsCard title="توضیحات" items={[["درباره من", profile.description]]} />
          )}
        </div>
        <div className="grid min-w-0 gap-4">
          <DetailsCard
            title="اطلاعات تماس"
            icon={ContactRound}
            items={[
              ["شماره موبایل", profile.mobile],
              ["ایمیل", profile.email],
              ["تلفن", profile.phone],
            ]}
          />
          {profile.roles.length > 0 && (
            <section
              aria-label="نقش‌های سامانه"
              className="min-w-0 rounded-2xl border border-line bg-surface p-4 shadow-sm sm:p-5"
            >
              <h2 className="mb-4 flex items-center gap-2 border-b border-line pb-4 text-base! font-bold">
                <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-info-soft text-link">
                  <ShieldCheck size={20} aria-hidden="true" />
                </span>{" "}
                نقش‌های سامانه
              </h2>
              <ul className="grid gap-3">
                {profile.roles.map((role, index) => (
                  <li key={index + role.name} className="rounded-xl border border-line bg-soft p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <strong className="text-base font-bold">{role.name}</strong>
                      <span
                        className={`rounded-lg px-2 py-1 text-sm ${role.isActive ? "bg-success-soft text-success" : "bg-warning-soft text-warning"}`}
                      >
                        {role.isActive ? "فعال" : "غیرفعال"}
                      </span>
                    </div>
                    {profileDate(role.startsAt) && (
                      <p className="mt-3 text-sm text-muted">
                        شروع دسترسی: {profileDate(role.startsAt)}
                      </p>
                    )}
                    {profileDate(role.endsAt) && (
                      <p className="mt-1 text-sm text-muted">
                        پایان دسترسی: {profileDate(role.endsAt)}
                      </p>
                    )}
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </div>
    </>
  );
}
