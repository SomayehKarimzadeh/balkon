import {
  buildingSubscriptionsResponse,
  saveBuildingSubscription,
} from "@/admin/server/building-subscriptions";
export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  return buildingSubscriptionsResponse((await params).id, request);
}
export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  return saveBuildingSubscription(request, (await params).id);
}
