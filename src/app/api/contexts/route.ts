import { cookies } from "next/headers";
import { ApiError } from "@/services/api-error";
import { contextErrorResponse, fetchContexts } from "@/services/server/contexts.service";

export async function GET() {
  try {
    const token = (await cookies()).get("balkon_token")?.value;
    if (!token) throw new ApiError("ابتدا وارد حساب کاربری شوید.", 401);
    return Response.json(await fetchContexts(token), {
      headers: { "Cache-Control": "private, no-store" },
    });
  } catch (error) {
    return contextErrorResponse(error);
  }
}
