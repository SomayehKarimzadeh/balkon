import { financeReport } from "@/services/server/finance-report";

export function GET(request: Request) {
  return financeReport(request, "accountBalances");
}
