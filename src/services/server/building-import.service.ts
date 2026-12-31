import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { importIssues, readBuildingImport } from "@/lib/building-import";
import { userErrorMessage } from "@/lib/user-error-message";
import { cookies } from "next/headers";
import { API_ENDPOINTS, getApiUrl } from "@/config/api";
import { ApiError } from "@/services/api-error";
import { fetchContexts } from "./contexts.service";

const maxFileSize = 5 * 1024 * 1024;
const maxRequestSize = maxFileSize + 128 * 1024;
const headers = { "Cache-Control": "private, no-store" };

function verifyOrigin(request: Request) {
  const origin = request.headers.get("origin");
  const host = request.headers.get("host") ?? new URL(request.url).host;
  if (origin && new URL(origin).host !== host)
    throw new ApiError("درخواست باید از همین سایت ارسال شود.", 403);
}

export async function commitBuildingImport(request: Request, id: string) {
  try {
    verifyOrigin(request);
    const jar = await cookies();
    const token = jar.get("balkon_token")?.value;
    if (!token) throw new ApiError("برای ثبت اطلاعات وارد حساب خود شوید.", 401);
    const { data } = await fetchContexts(token);
    const selected = data.selectedContext;
    if (!selected || selected.mode !== "MANAGEMENT")
      throw new ApiError("اجازه ثبت اطلاعات این ساختمان را ندارید.", 403);
    const [ticket, signature] = (jar.get("balkon_import")?.value ?? "").split(".");
    const expected = createHmac("sha256", token)
      .update(ticket ?? "")
      .digest("base64url");
    if (
      !signature ||
      signature.length !== expected.length ||
      !timingSafeEqual(Buffer.from(signature), Buffer.from(expected))
    )
      throw new ApiError("ابتدا فایل را برای بررسی ارسال کنید.", 409);
    const reviewed = JSON.parse(Buffer.from(ticket, "base64url").toString("utf8"));
    const body = await request.json();
    if (
      reviewed.id !== id ||
      reviewed.contextCode !== selected.contextCode ||
      body.contextCode !== selected.contextCode ||
      !reviewed.allowed ||
      reviewed.expires < Date.now()
    )
      throw new ApiError(
        "فایل آماده تأیید نیست یا ساختمان انتخاب‌شده تغییر کرده است. فایل را دوباره بررسی کنید.",
        409,
      );
    // The backend defaults occupancyStartDate to today's registration date.
    const upstream = await fetch(
      getApiUrl(`${API_ENDPOINTS.buildingImports}/${encodeURIComponent(id)}/commit`),
      {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
          "X-Context-Code": selected.contextCode,
        },
        body: JSON.stringify({}),
        cache: "no-store",
        redirect: "error",
        signal: AbortSignal.timeout(60000),
      },
    );
    if (upstream.status >= 500)
      throw new ApiError(
        "نتیجه ثبت مشخص نشد؛ پیش از تلاش دوباره وضعیت ساختمان را بررسی کنید.",
        502,
      );
    const payload = await upstream.json();
    const completed =
      upstream.ok && payload.success === true && payload.data?.status === "completed";
    const errors = [...importIssues(payload.errors), ...importIssues(payload.data?.errors)];
    const conflicts = payload.data?.membershipConflicts;
    if (Array.isArray(conflicts) && conflicts.length)
      errors.push({
        message: "تعارض عضویت وجود دارد؛ عضویت فرد را اصلاح کنید و دوباره تأیید را بزنید.",
      });
    if (completed) jar.set("balkon_import", "", { path: "/api/buildings/imports", maxAge: 0 });
    return Response.json(
      {
        success: completed,
        message: completed
          ? "اطلاعات ساختمان با موفقیت ثبت شد."
          : userErrorMessage(payload.message, "ثبت نهایی تأیید نشد. وضعیت فایل را بررسی کنید."),
        errors,
      },
      { status: completed ? 200 : upstream.ok ? 409 : upstream.status, headers },
    );
  } catch (error) {
    return Response.json(
      {
        success: false,
        message:
          error instanceof ApiError
            ? error.message
            : "نتیجه ثبت مشخص نشد؛ پیش از تلاش دوباره وضعیت ساختمان را بررسی کنید.",
      },
      { status: error instanceof ApiError ? error.status : 502, headers },
    );
  }
}

async function uploadedFile(request: Request) {
  if (!request.headers.get("content-type")?.toLowerCase().startsWith("multipart/form-data;"))
    throw new ApiError("فایل را با بخش انتخاب فایل ارسال کنید.", 415);
  const declaredLength = Number(request.headers.get("content-length"));
  if (Number.isFinite(declaredLength) && declaredLength > maxRequestSize)
    throw new ApiError("حجم فایل باید حداکثر ۵ مگابایت باشد.", 413);
  if (!request.body) throw new ApiError("فایل اطلاعات ساکنان را انتخاب کنید.", 422);
  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let length = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      length += value.byteLength;
      if (length > maxRequestSize) {
        await reader.cancel();
        throw new ApiError("حجم فایل باید حداکثر ۵ مگابایت باشد.", 413);
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }
  const body = new Uint8Array(length);
  let offset = 0;
  for (const chunk of chunks) {
    body.set(chunk, offset);
    offset += chunk.byteLength;
  }
  let form: FormData;
  try {
    form = await new Response(body, {
      headers: { "Content-Type": request.headers.get("content-type")! },
    }).formData();
  } catch {
    throw new ApiError("فایل ارسالی قابل‌خواندن نیست؛ دوباره انتخاب کنید.", 400);
  }
  const files = form.getAll("file");
  if (files.length !== 1 || !(files[0] instanceof File))
    throw new ApiError("یک فایل اطلاعات ساکنان انتخاب کنید.", 422);
  const file = files[0];
  if (!/\.(csv|xlsx|xls)$/i.test(file.name))
    throw new ApiError("فایل CSV یا اکسل انتخاب کنید.", 422);
  if (file.size === 0) throw new ApiError("فایل انتخاب‌شده خالی است.", 422);
  if (file.size > maxFileSize) throw new ApiError("حجم فایل باید حداکثر ۵ مگابایت باشد.", 413);
  return { file, contextCode: form.get("contextCode") };
}

export async function uploadBuildingImport(request: Request) {
  try {
    verifyOrigin(request);
    const token = (await cookies()).get("balkon_token")?.value;
    if (!token) throw new ApiError("برای ارسال فایل وارد حساب خود شوید.", 401);
    const { data } = await fetchContexts(token);
    const selected = data.selectedContext;
    if (!selected || selected.mode !== "MANAGEMENT")
      throw new ApiError("ابتدا ساختمان را با نقش مدیریتی انتخاب کنید.", 403);
    const { file, contextCode } = await uploadedFile(request);
    if (contextCode !== selected.contextCode)
      throw new ApiError("ساختمان انتخاب‌شده تغییر کرده است. صفحه را تازه‌سازی کنید.", 409);
    const form = new FormData();
    form.append("file", file, file.name);
    const upstream = await fetch(getApiUrl(`${API_ENDPOINTS.buildingImports}?file`), {
      method: "POST",
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${token}`,
        "X-Context-Code": selected.contextCode,
      },
      body: form,
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(60000),
    });
    if (upstream.status >= 500)
      throw new ApiError("سرویس بررسی فایل در دسترس نیست؛ نتیجه ارسال مشخص نشد.", 502);
    let response: unknown;
    try {
      response = await upstream.json();
    } catch {
      throw new ApiError("پاسخ بررسی فایل قابل‌خواندن نیست؛ نتیجه ارسال مشخص نشد.", 502);
    }
    if (!response || typeof response !== "object" || Array.isArray(response))
      throw new ApiError("پاسخ بررسی فایل معتبر نیست؛ نتیجه ارسال مشخص نشد.", 502);
    const payload = response as Record<string, unknown>;
    let review = null;
    if (upstream.ok && payload.success === true) {
      try {
        review = readBuildingImport(payload.data);
      } catch {
        throw new ApiError("پاسخ بررسی فایل کامل نیست؛ ثبت نهایی انجام نشد.", 502);
      }
      const ticket = Buffer.from(
        JSON.stringify({
          id: review.id,
          contextCode,
          allowed: !review.hasErrors && review.status === "parsed",
          expires: Date.now() + 3600000,
        }),
      ).toString("base64url");
      const signature = createHmac("sha256", token).update(ticket).digest("base64url");
      (await cookies()).set("balkon_import", `${ticket}.${signature}`, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production" && request.url.startsWith("https:"),
        sameSite: "strict",
        path: "/api/buildings/imports",
        maxAge: 3600,
      });
    }
    return Response.json(
      {
        success: upstream.ok && payload.success === true,
        message: userErrorMessage(
          payload.message,
          upstream.ok
            ? "نتیجه بررسی فایل دریافت شد."
            : "بررسی فایل انجام نشد. دوباره وضعیت فایل را بررسی کنید.",
        ),
        data: review,
        errors: importIssues(payload.errors),
      },
      { status: upstream.status, headers },
    );
  } catch (error) {
    const timeout = error instanceof Error && error.name === "TimeoutError";
    return Response.json(
      {
        success: false,
        message:
          error instanceof ApiError
            ? error.message
            : timeout
              ? "دریافت نتیجه بررسی طول کشید؛ پیش از ارسال مجدد، وضعیت فایل را بررسی کنید."
              : "ارتباط هنگام ارسال فایل قطع شد؛ نتیجه ارسال مشخص نیست.",
      },
      { status: error instanceof ApiError ? error.status : timeout ? 504 : 502, headers },
    );
  }
}
