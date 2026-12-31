export type BuildingUnit = {
  id: string;
  number: string;
  floor: number | null;
  block: { id: string; name: string | null } | null;
  occupancy: string | null;
};

export type AdditionalBuildingDetails = {
  totalLandArea: string | null;
  totalBuiltArea: string | null;
  constructionYear: number | null;
  totalFloorsCount: number | null;
  totalUnitsCount: number | null;
  elevatorCount: number | null;
  structureTypeLabel: string | null;
  heatingSystemLabel: string | null;
  coolingSystemLabel: string | null;
  ownershipDocumentStatus: string | null;
};

export type CurrentBuilding = {
  id: string;
  code: string | null;
  name: string | null;
  nameEn: string | null;
  unitCount: number | null;
  typeLabel: string | null;
  city: string | null;
  district: string | null;
  address: string | null;
  postalCode: string | null;
  phone: string | null;
  canViewAdditionalDetails: boolean;
  details: AdditionalBuildingDetails | null;
  schematic: BuildingUnit[] | null;
};
