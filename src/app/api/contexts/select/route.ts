import { cookies } from "next/headers";
import { ApiError } from "@/services/api-error";
import { contextErrorResponse, fetchContexts } from "@/services/server/contexts.service";

export async function POST(request: Request) {
  try {
    const token = (await cookies()).get("balkon_token")?.value;
    if (!token) throw new ApiError("ابتدا وارد حساب کاربری شوید.", 401);
    let body: unknown;
    try {
      body = await request.json();
    } catch {
      throw new ApiError("درخواست انتخاب ساختمان معتبر نیست.", 400);
    }
    const code =
      body &&
      typeof body === "object" &&
      "contextCode" in body &&
      typeof body.contextCode === "string"
        ? body.contextCode
        : "";
    if (!code.trim()) throw new ApiError("ساختمان و نقش را انتخاب کنید.", 422);
    // The upstream checks whether the selected context belongs to the authenticated user.
    const selected = await fetchContexts(token, code);
    return Response.json(selected, { headers: { "Cache-Control": "private, no-store" } });
  } catch (error) {
    return contextErrorResponse(error);
  }
}
