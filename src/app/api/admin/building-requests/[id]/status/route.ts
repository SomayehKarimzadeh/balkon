import { updateBuildingRequestStatus } from "@/admin/server/building-requests";
export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return updateBuildingRequestStatus(request, id);
}
