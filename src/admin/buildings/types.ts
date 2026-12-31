export type BuildingRecord = {
  id: string;
  name: string;
  nameEn: string | null;
  code: string | null;
  number: string | null;
  status: string | null;
  statusLabel: string | null;
  type: number | null;
  typeLabel: string | null;
  address: string | null;
  city: string | null;
  district: string | null;
  phone: string | null;
  postalCode: string | null;
  totalLandArea: string | number | null;
  totalBuiltArea: string | number | null;
  constructionYear: number | null;
  totalFloorsCount: number | null;
  counts: { units: number | null; blocks: number | null; memberships: number | null };
  createdAt: string | null;
  updatedAt: string | null;
};
export type BuildingManager = {
  fullName: string | null;
  mobile: string | null;
  start: string | null;
  end: string | null;
  verificationStatus: string | null;
};
export type BuildingDetail = BuildingRecord & {
  unitCount: number | null;
  elevatorCount: number | null;
  setupCompleted: boolean | null;
  plan: { name: string | null; code: string | null } | null;
  primaryManager: BuildingManager | null;
  nextManager: BuildingManager | null;
  memberships:
    | {
        id: string;
        fullName: string | null;
        mobile: string | null;
        joinedAt: string | null;
        roles: string[];
      }[]
    | null;
};
export type CreateBuildingInput = {
  name: string;
  nameEn: string;
  type: number;
  phone: string;
  address?: string;
  city?: string;
};
