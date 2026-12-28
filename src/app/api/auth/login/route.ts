import { cookies } from "next/headers";
import {
  normalizeMobile,
  validateMobile,
  validatePassword,
} from "@/features/auth/shared/validation";
import { ApiError } from "@/services/api-error";
import { loginWithPassword } from "@/services/server/auth.service";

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

  const record = body && typeof body === "object" ? (body as Record<string, unknown>) : {};
  const mobile = typeof record.mobile === "string" ? record.mobile : "";
  const password = typeof record.password === "string" ? record.password : "";
  const mobileError = validateMobile(mobile);
  const passwordError = validatePassword(password);
  if (mobileError || passwordError) {
    return Response.json(
      { message: mobileError ?? passwordError },
      { status: 422, headers: noStore },
    );
  }

  try {
    const result = await loginWithPassword({
      mobile: normalizeMobile(mobile),
      password,
    });
    if (!result.token) {
      return Response.json(
        { message: "ورود تأیید شد اما نشست کاربری برنگشت." },
        { status: 502, headers: noStore },
      );
    }
    if (result.token) {
      const jar = await cookies();
      jar.delete("balkon_context");
      jar.set("balkon_token", result.token, {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        path: "/",
        maxAge: 60 * 60 * 24 * 7,
      });
    }
    return Response.json(result.body, { headers: noStore });
  } catch (error) {
    if (error instanceof ApiError) {
      return Response.json(
        { message: error.message, code: error.code },
        { status: error.status, headers: noStore },
      );
    }
    return Response.json(
      { message: "ورود با مشکل روبه‌رو شد؛ دوباره تلاش کنید." },
      { status: 500, headers: noStore },
    );
  }
}
