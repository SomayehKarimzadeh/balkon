import { saveBuildingSubscription } from "@/admin/server/building-subscriptions";
export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string; subscriptionId: string }> },
) {
  const { id, subscriptionId } = await params;
  return saveBuildingSubscription(request, id, subscriptionId);
}
