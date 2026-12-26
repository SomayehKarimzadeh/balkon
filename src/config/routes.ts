export type DashboardSection = "home" | "building" | "finance" | "tickets" | "more";
export type DashboardRole = "manager" | "resident";

// Page URLs stay separate from backend endpoint configuration.
export const routes = {
  home: "/",
  login: "/login",
  profile: "/profile",
  panel: (role: DashboardRole) => "/app/" + role,
  demo: "/demo",
  dashboard(role: DashboardRole, section: DashboardSection = "home") {
    return `/demo/${role}${section === "home" ? "" : `/${section}`}`;
  },
} as const;
