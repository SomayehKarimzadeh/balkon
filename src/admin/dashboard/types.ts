export type AdminBuilding = {
  id: string;
  name: string | null;
  managerName: string | null;
  status: { code: string | null; label: string | null } | null;
  createdAt: string | null;
};
export type AttentionBuildings = { count: number | null; items: AdminBuilding[] | null };
export type AdminDashboardData = {
  summary: {
    totalBuildings: number | null;
    buildingsNeedAttention: number | null;
    totalPeople: number | null;
    totalBuildingManagers: number | null;
  };
  attention: { waitingForCompletion: AttentionBuildings; withoutManager: AttentionBuildings };
  recentBuildings: AdminBuilding[] | null;
  requestedBuildingsCount: number | null;
};
