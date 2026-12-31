import "server-only";
import { cookies } from "next/headers";
import { API_ENDPOINTS, getApiUrl } from "@/config/api";
import { downloadFilename } from "@/lib/download-filename";
import { ApiError } from "@/services/api-error";
import { fetchContexts } from "./contexts.service";

const extensions: Record<string, string> = {
  "text/csv": ".csv",
  "application/csv": ".csv",
  "text/plain": ".csv",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": ".xlsx",
  "application/vnd.ms-excel": ".xls",
  "application/octet-stream": "",
  "application/zip": ".zip",
};
const privateHeaders = { "Cache-Control": "private, no-store" };

export async function downloadResidentsTemplate() {
  try {
    const token = (await cookies()).get("balkon_token")?.value;
    if (!token) throw new ApiError("برای دریافت فایل نمونه وارد حساب خود شوید.", 401);
    const { data } = await fetchContexts(token);
    const selected = data.selectedContext;
    if (!selected || selected.mode !== "MANAGEMENT")
      throw new ApiError("ابتدا ساختمان را با نقش مدیریتی انتخاب کنید.", 403);
    // Downloading a blank template does not import building data. The backend
    // authorizes this read separately from the plan's upload/commit feature.
    const upstream = await fetch(getApiUrl(API_ENDPOINTS.residentsTemplate), {
      method: "GET",
      headers: {
        Accept:
          "text/csv, application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, application/vnd.ms-excel, application/octet-stream",
        Authorization: `Bearer ${token}`,
        "X-Context-Code": selected.contextCode,
      },
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(15000),
    });
    if (!upstream.ok) {
      const status = [401, 403, 404, 429].includes(upstream.status) ? upstream.status : 502;
      const message =
        status === 401
          ? "نشست ورود منقضی شده است. دوباره وارد شوید."
          : status === 403
            ? "اجازه دریافت فایل نمونه را ندارید."
            : status === 404
              ? "فایل نمونه در سرویس پیدا نشد."
              : status === 429
                ? "کمی صبر کنید و دوباره فایل نمونه را دریافت کنید."
                : "فایل نمونه دریافت نشد؛ دوباره تلاش کنید.";
      throw new ApiError(message, status);
    }
    const contentType = upstream.headers.get("content-type") ?? "application/octet-stream";
    const mime = contentType.split(";")[0].trim().toLowerCase();
    if (
      !Object.hasOwn(extensions, mime) ||
      !upstream.body ||
      upstream.headers.get("content-length") === "0"
    )
      throw new ApiError("سرویس، فایل نمونه معتبری برنگرداند؛ دوباره تلاش کنید.", 502);
    const filename = downloadFilename(
      upstream.headers.get("content-disposition"),
      "residents-template" + extensions[mime],
    );
    const encodedFilename = encodeURIComponent(filename).replace(
      /[!'()*]/g,
      (character) => "%" + character.charCodeAt(0).toString(16).toUpperCase(),
    );
    return new Response(upstream.body, {
      headers: {
        ...privateHeaders,
        "Content-Type": contentType,
        "Content-Disposition": `attachment; filename="residents-template${extensions[mime]}"; filename*=UTF-8''${encodedFilename}`,
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    const timeout = error instanceof Error && error.name === "TimeoutError";
    return Response.json(
      {
        message:
          error instanceof ApiError
            ? error.message
            : timeout
              ? "دریافت فایل نمونه طول کشید؛ دوباره تلاش کنید."
              : "ارتباط با سرویس فایل نمونه برقرار نشد؛ دوباره تلاش کنید.",
      },
      {
        status: error instanceof ApiError ? error.status : timeout ? 504 : 502,
        headers: privateHeaders,
      },
    );
  }
}
