export type BuildingImportIssue = { message: string; rowNumber?: number };

export type BuildingImportReview = {
  id: string;
  status: string;
  statusLabel?: string;
  fileName: string;
  totalRows: number;
  validRows: number;
  errorRows: number;
  hasErrors: boolean;
  hasWarnings: boolean;
  errors: BuildingImportIssue[];
  warnings: BuildingImportIssue[];
  membershipConflictCount: number;
  committedAt: string | null;
};

export type BuildingImportResponse = {
  success: boolean;
  message: string;
  data: BuildingImportReview | null;
  errors: BuildingImportIssue[];
};
