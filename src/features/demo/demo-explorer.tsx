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
    <div className="demo-explorer max-w-[880px] mx-auto [&_.preview-body]:min-h-[420px] [&_.preview-sidebar]:w-[150px] [&_.preview-sidebar_>_span]:text-[12px] [&_.preview-sidebar_>_span]:p-[13px] [&_.preview-content]:p-[30px] [&_.preview-greeting_h3]:text-[18px] [&_.preview-stats]:gap-[14px] [&_.preview-stats_>_div]:p-[15px] [&_.preview-stats_>_div_>_span:not(.stat-icon)]:text-[11px] [&_.preview-notice_strong]:text-[12px] [&_.preview-notice_p]:text-[10px] [&_.preview-section-title_h4]:text-[12px] [&_.preview-notice]:py-[14px] max-[801px]:[&_.preview-sidebar]:w-[110px] max-[801px]:[&_.preview-content]:py-[22px] max-[801px]:[&_.preview-content]:px-4 max-[521px]:[&_.preview-content]:py-[18px] max-[521px]:[&_.preview-content]:px-3 max-[521px]:[&_.preview-body]:min-h-[330px] max-[521px]:[&_.preview-greeting_h3]:text-[13px] max-[521px]:[&_.preview-stats]:gap-[7px] max-[521px]:[&_.preview-stats_>_div]:py-[10px] max-[521px]:[&_.preview-stats_>_div]:px-2 max-[521px]:[&_.preview-stats_>_div_>_span:not(.stat-icon)]:text-[8px]">
      <div
        className="demo-navigation flex gap-2 mb-5 flex-wrap [&_button]:[border:1px_solid_var(--line)] [&_button]:text-muted [&_button]:bg-surface [&_button]:rounded-[8px] [&_button]:py-[10px] [&_button]:px-[15px] [&_button]:flex [&_button]:items-center [&_button]:gap-[9px] [&_button]:text-[13px] [&_button[aria-pressed=true]]:text-white [&_button[aria-pressed=true]]:[background:var(--brand-deep)] [&_button[aria-pressed=true]]:[border-color:var(--brand-deep)] max-[521px]:gap-[6px] max-[521px]:[&_button]:text-[10px] max-[521px]:[&_button]:gap-[6px] max-[521px]:[&_button]:py-[9px] max-[521px]:[&_button]:px-[10px] max-[521px]:[&_button_svg]:w-[15px]"
        role="group"
        aria-label="انتخاب بخش نمایشی"
      >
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
          <div className="demo-panel [border:1px_solid_var(--line)] rounded-[12px] p-7 min-h-[420px] [&_h2]:text-[23px] max-[521px]:p-[17px] max-[521px]:min-h-[370px] max-[521px]:[&_h2]:text-[20px] max-[521px]:[&_.section-description]:text-[11px]">
            <h2>واحدهای ساختمان نمونه</h2>
            <p className="section-description text-muted text-[13px] leading-[2.1]">
              چهار واحد ساختگی برای نمایش ساختار اطلاعات
            </p>
            <div className="table-scroll overflow-x-auto mt-[22px]">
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
                          className={`occupancy text-[color:var(--brand-strong)] [background:var(--brand-soft)] py-1 px-[9px] rounded-[5px] text-[11px] ${unit.occupancy === "خالی" ? "occupancy--vacant [background:var(--surface-soft)] text-muted" : ""}`}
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
          <div className="demo-panel [border:1px_solid_var(--line)] rounded-[12px] p-7 min-h-[420px] [&_h2]:text-[23px] max-[521px]:p-[17px] max-[521px]:min-h-[370px] max-[521px]:[&_h2]:text-[20px] max-[521px]:[&_.section-description]:text-[11px]">
            <h2>تابلوی اعلانات نمونه</h2>
            <div className="demo-notice-list grid gap-[15px] mt-5 [&_article]:p-5 [&_article]:[border:1px_solid_var(--line)] [&_article]:rounded-[9px] [&_h3]:text-[17px] [&_h3]:mt-[10px] [&_h3]:[font-weight:650] [&_p]:text-muted [&_p]:text-[13px] [&_p]:mt-[6px]">
              {demoNotices.map((notice) => (
                <article key={notice.title}>
                  <div className="flex items-center justify-between gap-3">
                    <span className="section-label inline-flex items-center gap-[9px] text-[color:var(--brand-strong)] text-[12px] [font-weight:550]">
                      {notice.category}
                    </span>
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
