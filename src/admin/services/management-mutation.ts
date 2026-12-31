import { ApiError, responseError } from "@/services/api-error";

export async function managementMutation<T>(
  path: string,
  method: "POST" | "PATCH",
  body?: object,
  created = false,
): Promise<T> {
  const uncertain =
    "نتیجه عملیات مشخص نشد؛ پیش از تلاش دوباره، اطلاعات این بخش را به‌روزرسانی و بررسی کنید.";
  let response;
  let payload;
  try {
    response = await fetch(path, {
      method,
      headers: {
        Accept: "application/json",
        ...(body ? { "Content-Type": "application/json" } : {}),
      },
      credentials: "same-origin",
      cache: "no-store",
      body: body ? JSON.stringify(body) : undefined,
      signal: AbortSignal.timeout(35000),
    });
    payload = await response.json();
  } catch {
    throw new ApiError(uncertain, 502);
  }
  if (response.status >= 500) throw new ApiError(uncertain, response.status);
  if (!response.ok) throw responseError(payload, response.status);
  if (response.status !== (created ? 201 : 200) || payload?.success !== true)
    throw new ApiError(uncertain, 502);
  return payload.data as T;
}
