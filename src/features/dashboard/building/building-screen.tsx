"use client";
import { useState } from "react";
import { Bell, Building2, Car, Download, Layers3, Search, Users } from "lucide-react";
import { type DashboardRole } from "@/config/routes";
import { normalizeDigits } from "@/features/auth/shared/validation";
import { building, formatNumber, notices, units } from "../demo/demo-data";
import { useDemo } from "../demo/demo-context";
import { Disclosure } from "../shared/disclosure";
import { SetupDialog } from "../setup/setup-dialog";
import { PageHeading, SectionHeading, Pill } from "../shared/ui";
function UnitTable() {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");
  const filtered = units.filter(
    (unit) =>
      (filter === "all" ||
        (filter === "vacant" ? unit.occupancy === "خالی" : unit.occupancy !== "خالی")) &&
      `${unit.number} ${unit.name}`.includes(normalizeDigits(query).trim()),
  );
  return (
    <>
      <div className="flex gap-[10px] items-center justify-between flex-wrap mb-[15px] max-[768px]:items-stretch">
        <label className="relative flex-1 max-w-[300px] [&_input]:w-full [&_input]:min-h-[41px] [&_input]:pt-[9px] [&_input]:ps-9 [&_input]:pb-[9px] [&_input]:pe-3 [&_input]:[font:inherit] [&_input]:text-[11px] [&_input]:[border:1px_solid_var(--border)] [&_input]:bg-surface [&_input]:rounded-[9px] [&_input]:text-[color:var(--text)] [&_svg]:absolute [&_svg]:[inset-inline-start:12px] [&_svg]:[top:12px] [&_svg]:text-muted max-[768px]:max-w-[none]">
          <span className="sr-only">جستجوی واحد یا ساکن</span>
          <Search size={16} aria-hidden="true" />
          <input
            placeholder="شماره واحد یا نام ساکن…"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </label>
        <div
          className="flex gap-1 p-1 [background:var(--surface-soft)] rounded-[9px] flex-wrap [&_button]:border-0 [&_button]:[background:transparent] [&_button]:py-[7px] [&_button]:px-3 [&_button]:[font:inherit] [&_button]:text-[11px] [&_button]:rounded-[7px] [&_button]:text-muted [&_button]:cursor-pointer [&_button[aria-pressed=true]]:bg-surface [&_button[aria-pressed=true]]:text-link [&_button[aria-pressed=true]]:[box-shadow:0_2px_5px_#123b6307] max-[768px]:justify-center max-[768px]:[&_button]:text-[10px] max-[768px]:[&_button]:px-[10px]"
          aria-label="فیلتر وضعیت واحد"
        >
          {[
            { value: "all", label: "همه" },
            { value: "occupied", label: "ساکن" },
            { value: "vacant", label: "خالی" },
          ].map((item) => (
            <button
              key={item.value}
              type="button"
              aria-pressed={filter === item.value}
              onClick={() => setFilter(item.value)}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>
      <div
        className="overflow-x-auto max-w-[100%]"
        tabIndex={0}
        role="region"
        aria-label="جدول واحدها، قابل پیمایش افقی"
      >
        <table className="w-full border-collapse min-w-[570px] text-start [&_th]:text-[10px] [&_th]:text-muted [&_th]:font-medium [&_th]:text-start [&_th]:py-[13px] [&_th]:px-[15px] [&_th]:[background:var(--surface-soft)] [&_th]:whitespace-nowrap [&_td]:[border-top:1px_solid_var(--line)] [&_td]:py-[14px] [&_td]:px-[15px] [&_td]:text-[11px] [&_td]:whitespace-nowrap [&_tbody_tr:hover]:[background:var(--surface-soft)]">
          <caption className="sr-only">واحدها و ساکنان نمونه ساختمان الماس</caption>
          <thead>
            <tr>
              {["واحد", "طبقه", "مساحت", "ساکن", "وضعیت"].map((label) => (
                <th scope="col" key={label}>
                  {label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map((unit) => (
              <tr key={unit.number}>
                <td>واحد {formatNumber(unit.number)}</td>
                <td>{unit.floor === 0 ? "همکف" : formatNumber(unit.floor)}</td>
                <td>{formatNumber(unit.area)} مترمربع</td>
                <td>{unit.name}</td>
                <td>
                  <Pill tone={unit.occupancy === "خالی" ? "gold" : "green"}>{unit.occupancy}</Pill>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!filtered.length && (
          <p className="text-center text-[color:var(--secondary)] py-[30px] px-[18px] text-[12px]">
            واحدی با این مشخصات پیدا نشد.
          </p>
        )}
      </div>
    </>
  );
}
export function BuildingScreen({ role }: { role: DashboardRole }) {
  const manager = role === "manager";
  const { resident } = useDemo();
  const [setupOpen, setSetupOpen] = useState(false);
  return (
    <>
      <PageHeading title="ساختمان" subtitle="مشخصات، اعضا و امکانات مجتمع مسکونی الماس" />
      <div className="flex gap-[18px] p-6 rounded-[14px] bg-surface [border:1px_solid_var(--border)] items-center [&_>_.ui-workspace-buildingAvatar]:w-[65px] [&_>_.ui-workspace-buildingAvatar]:h-[65px] [&_>_.ui-workspace-buildingAvatar]:rounded-[17px] [&_h2]:text-[18px] [&_h2]:font-bold [&_p]:text-[11px] [&_p]:text-[color:var(--secondary)] [&_p]:mt-1 max-[768px]:p-[18px] max-[768px]:gap-[13px] max-[768px]:[&_>_.ui-workspace-buildingAvatar]:w-[49px] max-[768px]:[&_>_.ui-workspace-buildingAvatar]:h-[56px] max-[768px]:[&_h2]:text-[15px]">
        <span className="ui-workspace-buildingAvatar w-[49px] h-[49px] shrink-0 [background:var(--brand)] text-white rounded-[13px] grid place-items-center [box-shadow:0_4px_12px_#123b6318]">
          <Building2 size={32} aria-hidden="true" />
        </span>
        <div>
          <h2>{building.name}</h2>
          <p>{building.address}</p>
          <div className="flex gap-5 mt-[10px] flex-wrap text-[11px] text-muted [&_strong]:text-link [&_strong]:me-1 max-[768px]:gap-3 max-[768px]:text-[10px]">
            <span>
              <strong>۲۴</strong> واحد
            </span>
            <span>
              <strong>۸</strong> طبقه
            </span>
            <span>
              <strong>۱</strong> بلوک
            </span>
            <span>
              <strong>۲</strong> آسانسور
            </span>
          </div>
        </div>
      </div>
      <div className="[&_>_*]:min-w-0 grid grid-cols-[1.2fr_1fr] gap-5 [align-items:start] max-[1024px]:grid-cols-[1fr]">
        <div>
          <SectionHeading title={manager ? "مدیریت ساختمان" : "امکانات واحد من"} />
          <div className="bg-surface [border:1px_solid_var(--border)] rounded-[13px] overflow-hidden [&_>_.ui-workspace-row]:px-[17px]">
            {manager ? (
              <>
                <Disclosure
                  title="اطلاعات ساختمان"
                  description="مشخصات کلی و بلوک‌ها"
                  icon={Building2}
                >
                  <p>مجتمع مسکونی الماس · مسکونی · سال ساخت ۱۳۹۸</p>
                  <p>یک بلوک، هشت طبقه و بیست‌وچهار واحد؛ تأسیسات مرکزی و دو آسانسور.</p>
                </Disclosure>
                <Disclosure
                  id="units-menu"
                  title="واحدها و ساکنان"
                  description="مالکیت، اجاره و وضعیت سکونت"
                  icon={Users}
                >
                  <UnitTable />
                </Disclosure>
                <Disclosure
                  title="هیئت‌مدیره و پرسنل"
                  description="اعضا، سمت‌ها و مسئولان ساختمان"
                  icon={Users}
                >
                  <p>مدیر ساختمان: {building.manager}</p>
                  <p>۳ عضو هیئت‌مدیره · ۲ نفر پرسنل</p>
                </Disclosure>
                <Disclosure
                  title="پارکینگ، انباری و خودروها"
                  description="امکانات اختصاصی واحدها"
                  icon={Car}
                >
                  <p>۲۴ جای پارک و ۲۴ انباری اختصاصی</p>
                  <p>فهرست خودروها به تفکیک واحد در نسخهٔ بعد تکمیل می‌شود.</p>
                </Disclosure>
                <Disclosure
                  title="ورود اطلاعات ساکنان"
                  description="آماده‌سازی اطلاعات از اکسل و CSV"
                  icon={Download}
                >
                  <p>فایل نمونه را دریافت و اطلاعات واحدها را در مرورگر پیش‌نمایش کنید.</p>
                  <button
                    className="min-h-[41px] rounded-[9px] py-[9px] px-4 inline-flex items-center justify-center gap-[7px] [font:inherit] text-[11px] [font-weight:550] cursor-pointer text-link! [border:1px_solid_var(--border)] bg-surface [&:hover]:[background:var(--brand-soft)] [&:disabled]:opacity-[0.45] [&:disabled]:cursor-not-allowed"
                    onClick={() => setSetupOpen(true)}
                  >
                    انتخاب فایل اطلاعات
                  </button>
                </Disclosure>
              </>
            ) : (
              <>
                <Disclosure
                  id="my-unit"
                  title={`\u0645\u0634\u062E\u0635\u0627\u062A \u0648\u0627\u062D\u062F ${formatNumber(resident.unit)}`}
                  description={`${resident.role} \u00B7 \u0637\u0628\u0642\u0647 ${formatNumber(resident.floor)}`}
                  icon={Building2}
                >
                  <p>مساحت: {formatNumber(resident.area)} متر مربع</p>
                  <p>۲ اتاق خواب · مالکیت/سکونت نمونه: {resident.role}</p>
                  <p>نام ساکن: {resident.name}</p>
                </Disclosure>
                <Disclosure title="اعضای خانواده" description="افراد ثبت‌شده در واحد" icon={Users}>
                  <p>۲ نفر ثبت‌شده در اطلاعات نمونه</p>
                </Disclosure>
                <Disclosure
                  title="خودروهای من"
                  description="اطلاعات خودرو و دسترسی پارکینگ"
                  icon={Car}
                >
                  <p>۱ خودروی ثبت‌شده برای واحد {formatNumber(resident.unit)}</p>
                </Disclosure>
                <Disclosure
                  title="پارکینگ و انباری من"
                  description="امکانات اختصاصی واحد"
                  icon={Layers3}
                >
                  <p>یک جای پارک و یک انباری اختصاصی با شماره {formatNumber(resident.unit)}</p>
                </Disclosure>
                <Disclosure
                  title="اطلاعات مدیریت ساختمان"
                  description="مدیر و مسئولان مجتمع"
                  icon={Users}
                >
                  <p>مدیر ساختمان: {building.manager}</p>
                  <p>پیگیری امور از بخش درخواست‌ها انجام می‌شود.</p>
                </Disclosure>
              </>
            )}
          </div>
        </div>
        <div>
          <SectionHeading title="خبرها و اطلاعیه‌ها" />
          <div className="bg-surface [border:1px_solid_var(--border)] rounded-[13px] overflow-hidden [&_>_.ui-workspace-row]:px-[17px]">
            <Disclosure
              id="notices"
              title="تابلوی اعلانات ساختمان"
              description="آخرین خبرها و برنامه‌های مشترک"
              icon={Bell}
            >
              {notices.map((notice) => (
                <div
                  className="ui-workspace-row flex justify-between items-center gap-3 py-[15px] px-0 [border-bottom:1px_solid_var(--line)] [&:last-child]:[border-bottom:0] [&_strong]:text-[12px] [&_strong]:font-semibold [&_p]:block [&_p]:text-[10px] [&_p]:text-[color:var(--secondary)] [&_p]:mt-[3px] [&_small]:block [&_small]:text-[10px] [&_small]:text-[color:var(--secondary)] [&_small]:mt-[3px]"
                  key={notice.title}
                >
                  <div>
                    <strong>{notice.title}</strong>
                    <p>{notice.text}</p>
                    <small>{notice.date}</small>
                  </div>
                  <Pill tone="gold">{notice.category}</Pill>
                </div>
              ))}
            </Disclosure>
            <Disclosure
              title="قوانین و برنامه‌های مشترک"
              description="برای همسایگی بهتر"
              icon={Building2}
            >
              <p>ساعت سکوت ساختمان از ۲۲ تا ۸ صبح است.</p>
              <p>برنامه نظافت مشاعات: شنبه و سه‌شنبه.</p>
            </Disclosure>
          </div>
        </div>
      </div>
      {setupOpen && <SetupDialog onClose={() => setSetupOpen(false)} />}
    </>
  );
}
