import { ShieldCheck } from "lucide-react";
import type { AdminProfile } from "../profile/types";
import { AdminDashboardScreen } from "./dashboard-screen";

export function AdminHome({ profile }: { profile: AdminProfile }) {
  return (
    <>
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold">پیشخوان ادمین</h1>
          <h2 className="mt-2 text-base! font-medium text-muted">
            {profile.displayName}، خوش آمدید
          </h2>
        </div>
        <span className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3 py-2 text-sm text-link">
          <ShieldCheck size={18} aria-hidden="true" /> مدیریت سامانه
        </span>
      </header>
      <AdminDashboardScreen />
    </>
  );
}
