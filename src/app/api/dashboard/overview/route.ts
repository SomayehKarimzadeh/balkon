import { dashboardReport } from "@/services/server/dashboard-reports";
export async function GET(request: Request) {
  return dashboardReport(request, "overview");
}
