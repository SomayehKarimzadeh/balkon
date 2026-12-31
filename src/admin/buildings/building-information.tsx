import type { ReactNode } from "react";
import { Building2, UserRound } from "lucide-react";
import { displayDate } from "@/lib/display-date";
import type { BuildingDetail } from "./types";
function Info({ label, value, ltr = false }: { label: string; value: ReactNode; ltr?: boolean }) {
  if (value == null || value === "") return null;
  return (
    <div className="min-w-0 border-b border-line py-3 last:border-0">
      <dt className="text-sm text-muted">{label}</dt>
      <dd className="mt-1 text-base font-semibold leading-8 [overflow-wrap:anywhere]">
        {ltr ? <bdi dir="ltr">{value}</bdi> : value}
      </dd>
    </div>
  );
}
export function BuildingInformation({ building }: { building: BuildingDetail }) {
  const multipleManagers = Boolean(building.primaryManager && building.nextManager);
  const number = (value: string | number | null) =>
    value == null
      ? null
      : typeof value === "number"
        ? value.toLocaleString("fa-IR")
        : value.replace(/\d/g, (digit) => Number(digit).toLocaleString("fa-IR"));
  return (
    <>
      <div className="grid min-w-0 items-start gap-4 xl:grid-cols-2">
        <section className="min-w-0 rounded-2xl border border-line bg-surface p-5 shadow-sm">
          <h2 className="flex items-center gap-2 text-lg! font-bold">
            <Building2 size={22} aria-hidden="true" />
            مشخصات ساختمان
          </h2>
          <dl className="mt-3 grid gap-x-5 sm:grid-cols-2">
            <Info label="نام انگلیسی" value={building.nameEn} ltr />
            <Info label="کد ساختمان" value={building.code} ltr />
            <Info label="شماره ساختمان" value={building.number} ltr />
            <Info label="نوع کاربری" value={building.typeLabel} />
            <Info label="شهر" value={building.city} />
            <Info label="منطقه" value={building.district} />
            <Info label="کد پستی" value={building.postalCode} ltr />
            <Info label="تلفن تماس" value={building.phone} ltr />
            <Info label="نشانی" value={building.address} />
            <Info
              label="راه‌اندازی ساختمان"
              value={
                building.setupCompleted == null
                  ? null
                  : building.setupCompleted
                    ? "تکمیل شده"
                    : "نیازمند تکمیل"
              }
            />
            <Info label="پلن مؤثر" value={building.plan?.name} />
            <Info
              label="تاریخ ثبت"
              value={building.createdAt ? displayDate(building.createdAt) : null}
            />
            <Info
              label="آخرین ویرایش"
              value={building.updatedAt ? displayDate(building.updatedAt) : null}
            />
          </dl>
        </section>
        <section className="min-w-0 rounded-2xl border border-line bg-surface p-5 shadow-sm">
          <h2 className="text-lg! font-bold">آمار و مشخصات فنی</h2>
          <dl className="mt-3 grid gap-x-5 sm:grid-cols-2">
            <Info label="واحدهای ساختمان" value={number(building.unitCount)} />
            <Info label="تعداد بلوک‌ها" value={number(building.counts.blocks)} />
            <Info label="تعداد عضویت‌ها" value={number(building.counts.memberships)} />
            <Info label="تعداد آسانسورها" value={number(building.elevatorCount)} />
            <Info
              label="سال ساخت (شمسی)"
              value={building.constructionYear?.toLocaleString("fa-IR", { useGrouping: false })}
            />
            <Info label="تعداد طبقات" value={number(building.totalFloorsCount)} />
            <Info label="مساحت زمین (متر مربع)" value={number(building.totalLandArea)} />
            <Info label="زیربنا (متر مربع)" value={number(building.totalBuiltArea)} />
          </dl>
        </section>
      </div>
      {(building.primaryManager || building.nextManager) && (
        <section
          aria-label="مدیران ساختمان"
          className="rounded-2xl border border-line bg-surface p-5 shadow-sm"
        >
          <h2 className="flex items-center gap-2 text-lg! font-bold">
            <UserRound size={22} aria-hidden="true" />
            مدیران ساختمان
          </h2>
          <div className={`mt-4 grid min-w-0 gap-4 ${multipleManagers ? "sm:grid-cols-2" : ""}`}>
            {(
              [
                ["مدیر فعلی", building.primaryManager],
                ["مدیر بعدی", building.nextManager],
              ] as const
            ).map(
              ([label, manager]) =>
                manager && (
                  <section key={label} className="min-w-0 rounded-xl bg-soft p-4">
                    <h3 className="text-base font-bold text-link">{label}</h3>
                    <dl className={multipleManagers ? undefined : "grid gap-x-6 sm:grid-cols-2"}>
                      <Info label="نام و نام خانوادگی" value={manager.fullName} />
                      <Info label="موبایل" value={manager.mobile} ltr />
                      <Info
                        label="شروع مدیریت"
                        value={manager.start ? displayDate(manager.start) : null}
                      />
                      <Info
                        label="پایان مدیریت"
                        value={manager.end ? displayDate(manager.end) : null}
                      />
                      <Info
                        label="بررسی مدارک"
                        value={
                          (
                            {
                              pending: "در انتظار بررسی",
                              approved: "تأییدشده",
                              rejected: "ردشده",
                            } as Record<string, string>
                          )[manager.verificationStatus ?? ""]
                        }
                      />
                    </dl>
                  </section>
                ),
            )}
          </div>
        </section>
      )}
      {building.memberships && building.memberships.length > 0 && (
        <section
          aria-label="اعضای ساختمان"
          className="rounded-2xl border border-line bg-surface p-5 shadow-sm"
        >
          <h2 className="text-lg! font-bold">اعضای ساختمان</h2>
          <ul className="mt-4 grid min-w-0 gap-3 sm:grid-cols-2">
            {building.memberships.map((member) => (
              <li key={member.id} className="min-w-0 rounded-xl border border-line p-4">
                <dl>
                  <Info label="نام" value={member.fullName} />
                  <Info label="شماره موبایل" value={member.mobile} ltr />
                  {member.roles.length > 0 && (
                    <Info label="نقش‌ها" value={member.roles.join("، ")} />
                  )}
                  <Info
                    label="تاریخ عضویت"
                    value={member.joinedAt ? displayDate(member.joinedAt) : null}
                  />
                </dl>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
