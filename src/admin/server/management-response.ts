import "server-only";
import { ApiError } from "@/services/api-error";
import { getAdminProfile } from "./profile";
import { readAdminToken } from "./session";

export async function managementResponse(
  work: (token: string) => Promise<unknown>,
  options: { request?: Request; mutation?: boolean; created?: boolean } = {},
) {
  const headers = { "Cache-Control": "private, no-store" };
  try {
    await getAdminProfile();
    const token = await readAdminToken();
    if (!token) throw new ApiError("ابتدا وارد پنل ادمین شوید.", 401);
    if (options.mutation && options.request) {
      const request = options.request;
      let sameOrigin = !request.headers.get("origin");
      try {
        if (request.headers.get("origin"))
          sameOrigin =
            new URL(request.headers.get("origin")!).host ===
            (request.headers.get("host") ?? new URL(request.url).host);
      } catch {
        sameOrigin = false;
      }
      if (!sameOrigin || request.headers.get("sec-fetch-site") === "cross-site")
        throw new ApiError("درخواست باید از همین سایت ارسال شود.", 403);
    }
    const data = await work(token);
    return Response.json({ success: true, data }, { status: options.created ? 201 : 200, headers });
  } catch (error) {
    const status = error instanceof ApiError ? error.status : 502;
    const message =
      options.mutation && status >= 500
        ? "نتیجه عملیات مشخص نشد؛ پیش از تلاش دوباره، اطلاعات این بخش را به‌روزرسانی و بررسی کنید."
        : error instanceof ApiError
          ? error.message
          : "اطلاعات دریافتی معتبر نیست؛ دوباره تلاش کنید.";
    return Response.json({ success: false, message }, { status, headers });
  }
}
export function validIdentifier(id: string) {
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id))
    throw new ApiError("شناسه انتخاب‌شده معتبر نیست.", 422);
  return id;
}
export async function readManagementBody(request: Request, allowed: string[]) {
  if (new URL(request.url).search)
    throw new ApiError("پارامتر اضافی در این عملیات مجاز نیست.", 422);
  let value;
  try {
    value = await request.json();
  } catch {
    throw new ApiError("اطلاعات فرم معتبر نیست.", 400);
  }
  if (
    !value ||
    typeof value !== "object" ||
    Array.isArray(value) ||
    Object.keys(value).some((key) => !allowed.includes(key))
  )
    throw new ApiError("اطلاعات فرم معتبر نیست.", 422);
  return value as Record<string, unknown>;
}
export async function requireEmptyRequest(request: Request) {
  if (new URL(request.url).search || (await request.text()).trim())
    throw new ApiError("این عملیات اطلاعات اضافه نمی‌پذیرد.", 422);
}
export function inputText(value: unknown, label: string, max: number, required = false) {
  if (value == null && !required) return null;
  if (typeof value !== "string") throw new ApiError(`${label} را وارد کنید.`, 422);
  const text = value.trim();
  if ((required && !text) || Array.from(text).length > max)
    throw new ApiError(
      `${label} را درست و حداکثر در ${max.toLocaleString("fa-IR")} نویسه وارد کنید.`,
      422,
    );
  return text || null;
}
