import { uploadBuildingImport } from "@/services/server/building-import.service";

export async function POST(request: Request) {
  return uploadBuildingImport(request);
}
