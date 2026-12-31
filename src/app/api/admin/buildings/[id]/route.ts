import { buildingDetailResponse } from "@/admin/server/buildings";
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  return buildingDetailResponse((await params).id);
}
