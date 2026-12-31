import { changeBuildingSuspension } from "@/admin/server/buildings";
export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  return changeBuildingSuspension(request, (await params).id, "unsuspend");
}
