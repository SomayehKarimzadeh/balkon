import { normalizeMobile, validateMobile } from "@/features/auth/shared/validation";
import { ApiError } from "@/services/api-error";
import { sendOtpToBackend } from "@/services/server/auth.service";

const noStore = { "Cache-Control": "no-store" };

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json(
      { message: "بدنهٔ درخواست باید JSON معتبر باشد." },
      { status: 400, headers: noStore },
    );
  }

  const mobile =
    body && typeof body === "object" && "mobile" in body && typeof body.mobile === "string"
      ? body.mobile
      : "";
  const error = validateMobile(mobile);
  if (error) return Response.json({ message: error }, { status: 422, headers: noStore });

  try {
    const result = await sendOtpToBackend({ mobile: normalizeMobile(mobile) });
    return Response.json(result, { headers: noStore });
  } catch (error) {
    if (error instanceof ApiError) {
      return Response.json(
        { message: error.message, code: error.code },
        { status: error.status, headers: noStore },
      );
    }
    return Response.json(
      { message: "ارسال کد با مشکل روبه‌رو شد؛ دوباره تلاش کنید." },
      { status: 500, headers: noStore },
    );
  }
}
