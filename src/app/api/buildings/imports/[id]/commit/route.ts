import { commitBuildingImport } from "@/services/server/building-import.service";

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return commitBuildingImport(request, id);
}
