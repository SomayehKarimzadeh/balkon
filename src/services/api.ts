import { ApiError, responseError } from "./api-error";

// Browser services call only our own Next.js routes; the upstream URL stays on the server.
async function requestJson(path: string, method: "GET" | "POST", body?: unknown): Promise<unknown> {
  let response: Response;
  try {
    response = await fetch(path, {
      method,
      headers: {
        Accept: "application/json",
        ...(body === undefined ? {} : { "Content-Type": "application/json" }),
      },
      credentials: "same-origin",
      cache: "no-store",
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(20_000),
    });
  } catch (error) {
    const timeout = error instanceof Error && error.name === "TimeoutError";
    throw new ApiError(
      timeout
        ? "پاسخ درخواست طول کشید؛ دوباره تلاش کنید."
        : "ارتباط با سرور برقرار نشد؛ اتصال اینترنت را بررسی کنید.",
      0,
    );
  }

  let payload: unknown;
  try {
    payload = await response.json();
  } catch {
    throw new ApiError("پاسخ دریافتی قابل‌خواندن نیست؛ دوباره تلاش کنید.", response.status);
  }
  if (!response.ok) throw responseError(payload, response.status);
  return payload;
}

export function postJson(path: string, body: unknown) {
  return requestJson(path, "POST", body);
}

export function getJson(path: string) {
  return requestJson(path, "GET");
}
