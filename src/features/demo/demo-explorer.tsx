"use client";

import { useState } from "react";
import { Bell, Building2, LayoutDashboard } from "lucide-react";
import { DashboardPreview } from "./dashboard-preview";
import { demoNotices, demoUnits } from "./data";

const tabs = [
  { id: "overview", label: "پیشخوان", icon: LayoutDashboard },
  { id: "units", label: "واحدهای نمونه", icon: Building2 },
  { id: "notices", label: "تابلوی اعلانات", icon: Bell },
] as const;

type Tab = (typeof tabs)[number]["id"];

export function DemoExplorer() {
  const [active, setActive] = useState<Tab>("overview");

  return (
    <div className="demo-explorer">
      <div className="demo-navigation" role="group" aria-label="انتخاب بخش نمایشی">
        {tabs.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            aria-pressed={active === id}
            aria-controls="demo-panel"
            onClick={() => setActive(id)}
          >
            <Icon size={18} aria-hidden="true" />
            {label}
          </button>
        ))}
      </div>
      <section id="demo-panel" aria-label={tabs.find((tab) => tab.id === active)?.label}>
        {active === "overview" && <DashboardPreview />}
        {active === "units" && (
          <div className="demo-panel">
            <h2>واحدهای ساختمان نمونه</h2>
            <p className="section-description">چهار واحد ساختگی برای نمایش ساختار اطلاعات</p>
            <div className="table-scroll">
              <table>
                <caption className="sr-only">اطلاعات ساختگی واحدهای ساختمان نمونه</caption>
                <thead>
                  <tr>
                    <th scope="col">شمارهٔ واحد</th>
                    <th scope="col">طبقه</th>
                    <th scope="col">مساحت (مترمربع)</th>
                    <th scope="col">وضعیت سکونت</th>
                  </tr>
                </thead>
                <tbody>
                  {demoUnits.map((unit) => (
                    <tr key={unit.number}>
                      <th scope="row">واحد {unit.number}</th>
                      <td>{unit.floor}</td>
                      <td>{unit.area}</td>
                      <td>
                        <span
                          className={`occupancy ${unit.occupancy === "خالی" ? "occupancy--vacant" : ""}`}
                        >
                          {unit.occupancy}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
        {active === "notices" && (
          <div className="demo-panel">
            <h2>تابلوی اعلانات نمونه</h2>
            <div className="demo-notice-list">
              {demoNotices.map((notice) => (
                <article key={notice.title}>
                  <div className="flex items-center justify-between gap-3">
                    <span className="section-label">{notice.category}</span>
                    <span className="text-sm text-muted">{notice.date}</span>
                  </div>
                  <h3>{notice.title}</h3>
                  <p>{notice.text}</p>
                </article>
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
