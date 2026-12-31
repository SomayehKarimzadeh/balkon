"use client";

import {
  ArrowDownLeft,
  ArrowUpRight,
  BadgeDollarSign,
  House,
  ReceiptText,
  UsersRound,
} from "lucide-react";
import { certainVacant, countText } from "@/lib/dashboard-metrics";
import { DashboardCard } from "./dashboard-card";
import { BalanceOverviewCard } from "./balance-overview-card";
import { OpenRequestsCard } from "./open-requests-card";
import type { DashboardFinance, DashboardOverview } from "./dashboard-types";

function occupancyPercent(value: unknown): number | null {
  const percent = typeof value === "string" && /^\d+(\.\d+)?$/.test(value) ? Number(value) : value;
  return typeof percent === "number" && Number.isFinite(percent) && percent >= 0 && percent <= 100
    ? percent
    : null;
}

export function DashboardCards({
  report,
  overview,
  contextCode,
  canViewCheques,
  canViewRequests,
  onFinance,
  onRequests,
}: {
  report?: DashboardFinance;
  overview?: DashboardOverview;
  contextCode: string;
  canViewCheques: boolean;
  canViewRequests: boolean;
  onFinance: () => void;
  onRequests: () => void;
}) {
  const financial = report?.dashboard;
  const building = overview?.building;
  const occupied = countText(building?.occupiedUnitsCount);
  const totalUnits = countText(building?.unitsCount);
  const withFamily = countText(building?.peopleCountWithFamily);
  const withoutFamily = countText(building?.peopleCountWithoutFamily);
  const occupancy = occupancyPercent(building?.occupancyRatePercent);
  return (
    <div
      role="group"
      aria-label="کارت‌های خلاصه ساختمان"
      dir="rtl"
      className="min-w-0 space-y-4 text-right"
    >
      <div className="grid min-w-0 grid-cols-1 items-stretch gap-4 md:grid-cols-2 xl:grid-cols-[minmax(0,1.4fr)_repeat(2,minmax(0,1fr))]">
        {report && (
          <BalanceOverviewCard
            report={report}
            contextCode={contextCode}
            canViewCheques={canViewCheques}
            onFinance={onFinance}
          />
        )}
        {financial && (
          <DashboardCard
            title="مطالبات از واحدها"
            label={financial.debt.overdue !== null ? "بدهی سررسیدگذشته" : "کل بدهی واحدها"}
            value={financial.debt.overdue ?? financial.debt.total}
            unit="ریال"
            Icon={BadgeDollarSign}
            badge="مالی"
            tone="red"
            details={[
              {
                label: "واحدهای دارای معوقه",
                value: financial.debt.overdueUnits,
                unit: "واحد",
                warning: true,
              },
              {
                label: "کل بدهی واحدها",
                value: financial.debt.overdue !== null ? financial.debt.total : null,
                unit: "ریال",
              },
              { label: "واحدهای بدهکار", value: financial.debt.debtorUnits, unit: "واحد" },
            ]}
          />
        )}
        {financial && (
          <DashboardCard
            title="شارژهای این دوره"
            label={
              financial.charges.collected !== null
                ? "وصولی شارژهای صادرشده در بازه"
                : "شارژ صادرشده در بازه"
            }
            value={financial.charges.collected ?? financial.charges.issued}
            unit="ریال"
            Icon={ReceiptText}
            badge="مالی"
            tone="green"
            details={[
              {
                label: "مبلغ شارژ صادرشده",
                value: financial.charges.collected !== null ? financial.charges.issued : null,
                unit: "ریال",
              },
              { label: "صورتحساب‌های تسویه‌شده", value: financial.charges.fullyPaid },
              { label: "کل صورتحساب‌های صادرشده", value: financial.charges.count },
            ]}
          />
        )}
      </div>
      <div className="grid min-w-0 grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-[repeat(auto-fit,minmax(230px,1fr))]">
        <OpenRequestsCard
          contextCode={contextCode}
          count={overview?.openTicketCount}
          checkedAt={overview?.checkedAt}
          enabled={canViewRequests}
          onRequests={onRequests}
        />
        {building && (
          <DashboardCard
            title="واحدهای ساختمان"
            label={
              occupied !== null && totalUnits !== null
                ? "دارای سکنه از کل واحدها"
                : occupied !== null
                  ? "واحدهای دارای سکنه"
                  : "کل واحدها"
            }
            value={
              occupied !== null && totalUnits !== null
                ? `${occupied} از ${totalUnits}`
                : (occupied ?? totalUnits)
            }
            unit="واحد"
            Icon={House}
            details={[
              {
                label: "درصد اشغال",
                value: occupancy !== null ? occupancy.toLocaleString("fa-IR") + "٪" : null,
              },
              { label: "خالی قطعی", value: countText(certainVacant(building)), unit: "واحد" },
              {
                label: "نیازمند بررسی",
                value: countText(building.needsReviewUnitsCount),
                unit: "واحد",
                warning: true,
              },
              {
                label: "وضعیت نامشخص",
                value: countText(building.unknownOccupancyUnitsCount),
                unit: "واحد",
              },
            ]}
          />
        )}
        {financial && (
          <DashboardCard
            title="گردش پول در دوره"
            label={
              financial.flow.net !== null
                ? "خالص گردش پول"
                : financial.flow.incoming !== null
                  ? "ورودی حساب‌ها"
                  : "خروجی حساب‌ها"
            }
            value={financial.flow.net ?? financial.flow.incoming ?? financial.flow.outgoing}
            unit="ریال"
            Icon={financial.flow.sign === -1 ? ArrowUpRight : ArrowDownLeft}
            badge="مالی"
            tone={financial.flow.sign === -1 ? "red" : "green"}
            details={[
              {
                label: "ورودی حساب‌ها",
                value: financial.flow.net !== null ? financial.flow.incoming : null,
                unit: "ریال",
              },
              {
                label: "خروجی حساب‌ها",
                value: financial.flow.net !== null ? financial.flow.outgoing : null,
                unit: "ریال",
              },
            ]}
            note="ورودی منهای خروجی؛ سود ساختمان نیست."
          />
        )}
        {building && (
          <DashboardCard
            title="افراد ساختمان"
            label={withFamily !== null ? "افراد با احتساب خانواده" : "افراد بدون احتساب خانواده"}
            value={withFamily ?? withoutFamily}
            unit="نفر"
            Icon={UsersRound}
            tone="violet"
            details={[
              {
                label: "بدون احتساب خانواده",
                value: withFamily !== null ? withoutFamily : null,
                unit: "نفر",
              },
              { label: "مالکان", value: countText(building.ownersCount), unit: "نفر" },
              { label: "مستأجران", value: countText(building.tenantsCount), unit: "نفر" },
              {
                label: "اعضای خانواده",
                value: countText(building.familyMembersCount),
                unit: "نفر",
              },
            ]}
          />
        )}
      </div>
    </div>
  );
}
