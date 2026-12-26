import { cookies } from "next/headers";
import { ApiError } from "@/services/api-error";
import { logoutCurrentDevice } from "@/services/server/logout.service";

const headers = { "Cache-Control": "private, no-store" };

export async function POST() {
  const jar = await cookies();
  const token = jar.get("balkon_token")?.value;
  try {
    if (token) await logoutCurrentDevice(token);

    // Keep the cookie when an upstream outage prevents logout, so the user can retry.
    jar.delete("balkon_context");
    jar.set("balkon_token", "", {
      path: "/",
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      maxAge: 0,
    });
    return Response.json(
      { success: true, code: "LOGOUT_SUCCESS", message: "خروج با موفقیت انجام شد." },
      { headers },
    );
  } catch (error) {
    if (error instanceof ApiError) {
      return Response.json(
        { message: error.message, code: error.code },
        { status: error.status, headers },
      );
    }
    return Response.json(
      { message: "خروج از حساب انجام نشد. دوباره تلاش کنید." },
      { status: 500, headers },
    );
  }
}
