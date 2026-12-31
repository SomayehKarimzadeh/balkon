import {
  ArrowUpLeft,
  Bell,
  Building2,
  Check,
  ChevronLeft,
  LayoutDashboard,
  MoreHorizontal,
  Users,
} from "lucide-react";
import { demoBuilding, demoNotices } from "./data";
import Image from "next/image";
import { brandAssets } from "@/lib/brand";
export function DashboardPreview() {
  return (
    <div
      className="dashboard-preview text-right bg-surface [border:1px_solid_var(--line)] rounded-[13px] overflow-hidden [box-shadow:-10px_24px_60px_#0b2b4c10,_0_2px_6px_#0b2b4c04]"
      aria-label="پیش‌نمایش داشبورد با اطلاعات ساختگی"
    >
      <div className="preview-toolbar min-h-[51px] py-[10px] px-4 [border-bottom:1px_solid_var(--line)] flex items-center justify-between text-[10px]">
        <div className="flex items-center gap-2">
          <span className="mini-mark w-[25px] h-[26px] grid place-items-center [background:transparent] rounded-[7px] [&_img]:w-[auto] [&_img]:h-[24px] [&_img]:[object-fit:contain]">
            <Image {...brandAssets.symbol} alt="" sizes="18px" />
          </span>
          <strong>{demoBuilding.name}</strong>
          <span className="sample-label text-[8px] text-[color:var(--brand-strong)] [background:var(--brand-soft)] [border:1px_solid_var(--brand-border)] rounded-[4px] py-0 px-[5px] ms-[2px]">
            نمونه
          </span>
        </div>
        <span className="preview-avatar rounded-[50%] [background:var(--brand-border)] text-[color:var(--brand-strong)] w-[26px] h-[26px] grid place-items-center text-[10px]">
          م
        </span>
      </div>
      <div className="preview-body flex min-h-[310px] max-[521px]:min-h-[280px]">
        <aside
          className="preview-sidebar w-[105px] [padding:20px_8px_13px] [border-inline-end:1px_solid_var(--line)] flex flex-col gap-[7px] shrink-0 [&_>_span]:flex [&_>_span]:items-center [&_>_span]:gap-2 [&_>_span]:py-[9px] [&_>_span]:px-[7px] [&_>_span]:rounded-[5px] [&_>_span]:text-[9px] [&_>_span]:text-muted [&_.sidebar-active]:[background:var(--brand-soft)] [&_.sidebar-active]:text-[color:var(--brand-strong)] max-[1101px]:w-[84px] max-[1101px]:px-[5px] max-[1101px]:[&_>_span]:gap-[5px] max-[1101px]:[&_>_span]:text-[8px] max-[1101px]:[&_>_span]:px-[5px] max-[801px]:w-[105px] max-[801px]:[&_>_span]:text-[9px] max-[801px]:[&_>_span]:gap-2 max-[801px]:[&_>_span]:px-[7px] max-[521px]:hidden"
          aria-hidden="true"
        >
          <span className="sidebar-active">
            <LayoutDashboard size={17} /> پیشخوان
          </span>
          <span>
            <Building2 size={17} /> واحدها
          </span>
          <span>
            <Users size={17} /> ساکنان
          </span>
          <span>
            <Bell size={17} /> اطلاعیه‌ها
          </span>
          <div className="sidebar-bottom mt-auto flex gap-[5px] items-center justify-center text-muted text-[8px]">
            <span className="online-dot inline-block w-[6px] h-[6px] rounded-[50%] [background:var(--accent)] shrink-0" />{" "}
            محیط نمایشی
          </div>
        </aside>
        <div className="preview-content [padding:22px_18px_10px] flex-1 [background:var(--surface-soft)] min-w-0 max-[1101px]:px-[10px] max-[801px]:[padding:20px_18px_10px] max-[521px]:[padding:18px_13px_10px]">
          <div className="preview-greeting flex items-end justify-between gap-2 mb-[17px] [&_h3]:font-bold [&_h3]:text-[12px] [&_h3]:mt-[3px] max-[521px]:[&_h3]:text-[13px]">
            <div>
              <span className="eyebrow-small text-muted text-[8px]">خانه‌ای برای مدیریت بهتر</span>
              <h3>روزتان بخیر، مدیر ساختمان</h3>
            </div>
            <span className="preview-date text-muted text-[7px] whitespace-nowrap pb-[2px] max-[1101px]:hidden">
              دوشنبه، ۲۴ آذر
            </span>
          </div>
          <div className="preview-stats grid grid-cols-[repeat(3,_1fr)] gap-[7px] [&_>_div]:bg-surface [&_>_div]:[border:1px_solid_var(--line)] [&_>_div]:rounded-[7px] [&_>_div]:p-[10px] [&_>_div]:flex [&_>_div]:items-start [&_>_div]:flex-col [&_>_div_>_span:not(.stat-icon)]:text-[7px] [&_>_div_>_span:not(.stat-icon)]:text-muted [&_>_div_>_span:not(.stat-icon)]:whitespace-nowrap [&_strong]:text-[21px] [&_strong]:[font-weight:650] [&_strong]:mt-[3px] [&_strong]:leading-[1.6] [&_small]:text-muted [&_small]:text-[7px] [&_small]:font-normal max-[1101px]:[&_>_div]:py-2 max-[1101px]:[&_>_div]:px-[6px] max-[521px]:[&_>_div]:p-[10px] max-[521px]:[&_>_div_>_span:not(.stat-icon)]:text-[8px]">
            <div>
              <span className="stat-icon w-[27px] h-[27px] rounded-[7px] grid place-items-center mb-[9px] brand-tone text-[color:var(--brand-strong)] [background:var(--brand-soft)]">
                <Building2 size={17} aria-hidden="true" />
              </span>
              <span>واحدهای ساختمان</span>
              <strong>
                {demoBuilding.totalUnits.toLocaleString("fa-IR")} <small>واحد</small>
              </strong>
            </div>
            <div>
              <span className="stat-icon w-[27px] h-[27px] rounded-[7px] grid place-items-center mb-[9px] accent text-[color:var(--accent-strong)] [background:var(--accent-soft)]">
                <Users size={17} aria-hidden="true" />
              </span>
              <span>ساکنان ساختمان</span>
              <strong>
                {demoBuilding.residentCount.toLocaleString("fa-IR")} <small>نفر</small>
              </strong>
            </div>
            <div>
              <span className="stat-icon w-[27px] h-[27px] rounded-[7px] grid place-items-center mb-[9px] amber text-[color:var(--accent-strong)] [background:var(--accent-soft)]">
                <Bell size={17} aria-hidden="true" />
              </span>
              <span>اطلاعیه‌های جدید</span>
              <strong>
                {demoNotices.length.toLocaleString("fa-IR")} <small>اطلاعیه</small>
              </strong>
            </div>
          </div>
          <div className="preview-notices mt-3 bg-surface [padding:10px_12px_0] [border:1px_solid_var(--line)] rounded-[7px]">
            <div className="preview-section-title flex justify-between items-center text-muted [&_h4]:text-[9px] [&_h4]:font-semibold [&_h4]:text-ink">
              <h4>تابلوی اعلانات</h4>
              <MoreHorizontal size={18} aria-hidden="true" />
            </div>
            {demoNotices.slice(0, 2).map((notice, index) => (
              <div
                className="preview-notice flex items-center gap-[7px] py-[10px] px-0 [&_+_.preview-notice]:[border-top:1px_solid_var(--line)] [&_strong]:text-[8px] [&_strong]:[font-weight:550] [&_strong]:block [&_p]:text-[7px] [&_p]:text-muted [&_p]:mt-[2px] [&_>_svg]:ms-auto [&_>_svg]:text-muted"
                key={notice.title}
              >
                <span
                  className={`notice-icon w-[27px] h-[28px] rounded-[6px] grid place-items-center ${index === 0 ? "brand-tone text-[color:var(--brand-strong)] [background:var(--brand-soft)]" : "accent text-[color:var(--accent-strong)] [background:var(--accent-soft)]"}`}
                >
                  <Bell size={15} aria-hidden="true" />
                </span>
                <div>
                  <strong>{notice.title}</strong>
                  <p>
                    {notice.date} · {notice.category}
                  </p>
                </div>
                <ChevronLeft size={14} aria-hidden="true" />
              </div>
            ))}
          </div>
          <div className="preview-bottom-note flex justify-between items-center mt-[11px] text-[7px] text-muted [&_>_span]:flex [&_>_span]:items-center [&_>_span]:gap-[5px] [&_.online-dot]:w-[4px] [&_.online-dot]:h-[4px]">
            <span>
              <span className="online-dot inline-block w-[6px] h-[6px] rounded-[50%] [background:var(--accent)] shrink-0" />{" "}
              همه‌چیز، در یک نگاه
            </span>
            <ArrowUpLeft size={15} aria-hidden="true" />
          </div>
        </div>
      </div>
      <div className="preview-caption flex justify-center items-center gap-[5px] bg-surface [border-top:1px_solid_var(--line)] text-muted text-[8px] p-[7px] max-[521px]:text-[7px]">
        <Check size={13} aria-hidden="true" /> تمامی اطلاعات این پیش‌نمایش ساختگی است.
      </div>
    </div>
  );
}
