"use client";

import { useQuery } from "@tanstack/react-query";

export class DashboardReportError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
  }
}

export function isAccessDenied(error: Error | null) {
  return error instanceof DashboardReportError && [401, 403].includes(error.status);
}

export function useDashboardReport<Report>(
  section: string,
  contextCode: string,
  filters: Record<string, string> = {},
  enabled = true,
) {
  const query = new URLSearchParams({ contextCode, ...filters }).toString();

  return useQuery<Report>({
    queryKey: ["live-dashboard", section, query],
    enabled,
    retry: false,
    gcTime: 0,
    queryFn: async ({ signal }) => {
      const response = await fetch(`/api/dashboard/${section}?${query}`, {
        signal,
        cache: "no-store",
      });
      const report = await response.json();
      if (!response.ok) {
        throw new DashboardReportError(report.message || "گزارش دریافت نشد.", response.status);
      }
      return report as Report;
    },
  });
}
