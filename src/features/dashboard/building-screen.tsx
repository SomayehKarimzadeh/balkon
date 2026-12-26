"use client";
import { useState } from "react";
import { Bell, Building2, Car, Download, Layers3, Search, Users } from "lucide-react";
import { type DashboardRole } from "@/config/routes";
import { normalizeDigits } from "@/features/auth/validation";
import { building, formatNumber, notices, units } from "./demo-data";
import { useDemo } from "./demo-context";
import { Disclosure } from "./disclosure";
import { SetupDialog } from "./setup-dialog";
import { PageHeading, SectionHeading, Pill } from "./ui";
import styles from "./workspace.module.css";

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
      <div className={styles.filterBar}>
        <label className={styles.searchField}>
          <span className="sr-only">جستجوی واحد یا ساکن</span>
          <Search size={16} aria-hidden="true" />
          <input
            placeholder="شماره واحد یا نام ساکن…"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </label>
        <div className={styles.segmented} aria-label="فیلتر وضعیت واحد">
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
        className={styles.tableScroll}
        tabIndex={0}
        role="region"
        aria-label="جدول واحدها، قابل پیمایش افقی"
      >
        <table className={styles.table}>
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
        {!filtered.length && <p className={styles.empty}>واحدی با این مشخصات پیدا نشد.</p>}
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
      <div className={styles.buildingSummary}>
        <span className={styles.buildingAvatar}>
          <Building2 size={32} aria-hidden="true" />
        </span>
        <div>
          <h2>{building.name}</h2>
          <p>{building.address}</p>
          <div className={styles.buildingMetrics}>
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
      <div className={styles.twoColumns}>
        <div>
          <SectionHeading title={manager ? "مدیریت ساختمان" : "امکانات واحد من"} />
          <div className={styles.list}>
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
                  <button className={styles.secondaryButton} onClick={() => setSetupOpen(true)}>
                    انتخاب فایل اطلاعات
                  </button>
                </Disclosure>
              </>
            ) : (
              <>
                <Disclosure
                  id="my-unit"
                  title={`مشخصات واحد ${formatNumber(resident.unit)}`}
                  description={`${resident.role} · طبقه ${formatNumber(resident.floor)}`}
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
          <div className={styles.list}>
            <Disclosure
              id="notices"
              title="تابلوی اعلانات ساختمان"
              description="آخرین خبرها و برنامه‌های مشترک"
              icon={Bell}
            >
              {notices.map((notice) => (
                <div className={styles.row} key={notice.title}>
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
