import type { loadFinanceSummary } from "../finance/finance-summary";

export type DashboardFinance = Awaited<ReturnType<typeof loadFinanceSummary>>;
export type DashboardOverview = {
  building: Record<string, unknown> | null;
  openTicketCount?: number | null;
  asOfDate?: string;
  checkedAt?: string;
};
