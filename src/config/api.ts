import "server-only";

// Reuse this configuration in server services; the browser calls our own API routes.
export const API_BASE_URL = process.env.API_BASE_URL?.trim() || "https://balkonapp.ir";
export const API_ENDPOINTS = {
  dashboardOverview: "/api/v1/dashboard/overview",
  accountBalances: "/api/v1/finance/reports/accounts/balances",
  financeSummary: "/api/v1/finance/dashboard/summary",
  unitDebts: "/api/v1/finance/reports/units/debts",
  cheques: "/api/v1/finance/cheques",
  tickets: "/api/v1/tickets",
  residentsTemplate: "/api/v1/buildings/templates/residents",
  buildingImports: "/api/v1/buildings/imports",
  buildingRequest: "/api/v1/building_request",
  currentBuilding: "/api/v1/buildings/current",
  requestOtp: "/api/v1/auth/otp",
  login: "/api/v1/auth/login",
  me: "/api/v1/auth/me",
  logout: "/api/v1/auth/logout",
  contexts: "/api/v1/contexts",
  selectContext: "/api/v1/contexts/select",
} as const;

export function getApiUrl(path: string): URL {
  const base = new URL(API_BASE_URL);
  if (
    !["https:", "http:"].includes(base.protocol) ||
    base.username ||
    base.password ||
    base.search ||
    base.hash
  ) {
    throw new Error("Invalid API_BASE_URL configuration");
  }
  return new URL(`${API_BASE_URL.replace(/\/+$/, "")}/${path.replace(/^\/+/, "")}`);
}
