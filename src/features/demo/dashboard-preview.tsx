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
    <div className="dashboard-preview" aria-label="پیش‌نمایش داشبورد با اطلاعات ساختگی">
      <div className="preview-toolbar">
        <div className="flex items-center gap-2">
          <span className="mini-mark">
            <Image {...brandAssets.symbol} alt="" sizes="18px" />
          </span>
          <strong>{demoBuilding.name}</strong>
          <span className="sample-label">نمونه</span>
        </div>
        <span className="preview-avatar">م</span>
      </div>
      <div className="preview-body">
        <aside className="preview-sidebar" aria-hidden="true">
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
          <div className="sidebar-bottom">
            <span className="online-dot" /> محیط نمایشی
          </div>
        </aside>
        <div className="preview-content">
          <div className="preview-greeting">
            <div>
              <span className="eyebrow-small">خانه‌ای برای مدیریت بهتر</span>
              <h3>روزتان بخیر، مدیر ساختمان</h3>
            </div>
            <span className="preview-date">دوشنبه، ۲۴ آذر</span>
          </div>
          <div className="preview-stats">
            <div>
              <span className="stat-icon brand-tone">
                <Building2 size={17} aria-hidden="true" />
              </span>
              <span>واحدهای ساختمان</span>
              <strong>
                {demoBuilding.totalUnits.toLocaleString("fa-IR")} <small>واحد</small>
              </strong>
            </div>
            <div>
              <span className="stat-icon accent">
                <Users size={17} aria-hidden="true" />
              </span>
              <span>ساکنان ساختمان</span>
              <strong>
                {demoBuilding.residentCount.toLocaleString("fa-IR")} <small>نفر</small>
              </strong>
            </div>
            <div>
              <span className="stat-icon amber">
                <Bell size={17} aria-hidden="true" />
              </span>
              <span>اطلاعیه‌های جدید</span>
              <strong>
                {demoNotices.length.toLocaleString("fa-IR")} <small>اطلاعیه</small>
              </strong>
            </div>
          </div>
          <div className="preview-notices">
            <div className="preview-section-title">
              <h4>تابلوی اعلانات</h4>
              <MoreHorizontal size={18} aria-hidden="true" />
            </div>
            {demoNotices.slice(0, 2).map((notice, index) => (
              <div className="preview-notice" key={notice.title}>
                <span className={`notice-icon ${index === 0 ? "brand-tone" : "accent"}`}>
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
          <div className="preview-bottom-note">
            <span>
              <span className="online-dot" /> همه‌چیز، در یک نگاه
            </span>
            <ArrowUpLeft size={15} aria-hidden="true" />
          </div>
        </div>
      </div>
      <div className="preview-caption">
        <Check size={13} aria-hidden="true" /> تمامی اطلاعات این پیش‌نمایش ساختگی است.
      </div>
    </div>
  );
}
