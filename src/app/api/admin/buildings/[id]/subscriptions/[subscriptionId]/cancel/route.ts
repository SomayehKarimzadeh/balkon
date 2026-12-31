import { cancelBuildingSubscription } from "@/admin/server/building-subscriptions";
export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string; subscriptionId: string }> },
) {
  const { id, subscriptionId } = await params;
  return cancelBuildingSubscription(request, id, subscriptionId);
}
