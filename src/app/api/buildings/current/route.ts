import { currentBuildingResponse } from "@/services/server/current-building.service";

export async function GET(request: Request) {
  return currentBuildingResponse(request);
}
