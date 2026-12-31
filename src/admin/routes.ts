export const adminRoutes = {
  home: "/admin",
  login: "/admin/login",
  profile: "/admin/profile",
  buildingRequests: "/admin/building-requests",
  subscriptionPlans: "/admin/subscription-plans",
  buildings: "/admin/buildings",
  building: (id: string) => `/admin/buildings/${encodeURIComponent(id)}`,
} as const;
