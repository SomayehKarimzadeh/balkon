import { cookies } from "next/headers";
import {
  normalizeDigits,
  normalizeMobile,
  validateMobile,
  validateOtp,
} from "@/features/auth/shared/validation";
import { ApiError } from "@/services/api-error";
import { verifyOtpWithBackend } from "@/services/server/auth.service";

const noStore = { "Cache-Control": "no-store" };

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ message: "درخواست نامعتبر است." }, { status: 400, headers: noStore });
  }

  const record = body && typeof body === "object" ? (body as Record<string, unknown>) : {};
  const mobile = typeof record.mobile === "string" ? record.mobile : "";
  const code = typeof record.code === "string" ? record.code : "";
  const error = validateMobile(mobile) ?? validateOtp(code);
  if (error) return Response.json({ message: error }, { status: 422, headers: noStore });

  try {
    const result = await verifyOtpWithBackend({
      mobile: normalizeMobile(mobile),
      code: normalizeDigits(code.trim()),
    });
    // A successful delivery or verification message alone cannot establish a login session.
    if (!result.token) {
      return Response.json(
        { message: "سرور توکن ورود معتبر برنگرداند." },
        { status: 502, headers: noStore },
      );
    }
    const jar = await cookies();
    jar.delete("balkon_context");
    jar.set("balkon_token", result.token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
    return Response.json(result.body, { headers: noStore });
  } catch (error) {
    if (error instanceof ApiError) {
      return Response.json(
        { message: error.message, code: error.code },
        { status: error.status, headers: noStore },
      );
    }
    return Response.json(
      { message: "خطا در تأیید کد. دوباره تلاش کنید." },
      { status: 500, headers: noStore },
    );
  }
}
