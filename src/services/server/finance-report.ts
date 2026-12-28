import { cookies } from "next/headers";
import { getApiUrl, API_ENDPOINTS } from "@/config/api";
import { fetchContexts, contextErrorResponse } from "@/services/server/contexts.service";
import { panelAccess } from "@/features/dashboard/shell/panel-access";
import { ApiError } from "@/services/api-error";

function date(value: string) {
  return (
    /^\d{4}-\d{2}-\d{2}$/.test(value) &&
    Number.isFinite(Date.parse(value)) &&
    new Date(value).toISOString().slice(0, 10) === value
  );
}
export async function financeReport(
  request: Request,
  report: "financeSummary" | "accountBalances",
) {
  try {
    const token = (await cookies()).get("balkon_token")?.value;
    if (!token) throw new ApiError("وارد حساب شوید.", 401);
    const params = new URL(request.url).searchParams;
    const url = getApiUrl(API_ENDPOINTS[report]);
    if (report === "accountBalances") {
      const type = params.get("accountType"),
        page = params.get("page") ?? "1";
      if ((type !== null && type !== "cash" && type !== "bank") || !/^[1-9]\d{0,8}$/.test(page))
        throw new ApiError("فیلتر حساب یا شماره صفحه معتبر نیست.", 422);
      if (type) url.searchParams.set("accountType", type);
      url.searchParams.set("page", page);
      url.searchParams.set("perPage", "20");
    }
    for (const key of ["fromDate", "toDate"]) {
      const v = params.get(key);
      if (v === null) continue;
      if (!date(v) || params.getAll(key).length !== 1)
        throw new ApiError("تاریخ معتبر وارد کنید.", 422);
      url.searchParams.set(key, v);
    }
    if ((params.get("fromDate") ?? "") > (params.get("toDate") ?? "9999-12-31"))
      throw new ApiError("شروع بازه باید پیش از پایان آن باشد.", 422);
    const { data } = await fetchContexts(token);
    const selectedContext = data.selectedContext;
    if (
      !selectedContext ||
      selectedContext.mode !== "MANAGEMENT" ||
      selectedContext.contextCode !== params.get("contextCode")
    )
      throw new ApiError("ساختمان انتخاب‌شده را بررسی کنید.", 403);
    const access = panelAccess({ ...data, selectedContext }, Date.now());
    if (!access.financeSummary) throw new ApiError("گزارش مالی برای این نقش فعال نیست.", 403);
    const res = await fetch(url, {
      headers: {
        ...(report === "accountBalances" ? { "X-Context-Code": selectedContext.contextCode } : {}),
        Authorization: "Bearer " + token,
        Accept: "application/json",
      },
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(15000),
    });
    if (!res.ok) throw new ApiError("گزارش مالی دریافت نشد.", res.status);
    const body = await res.json();
    if (
      body?.success !== true ||
      body.code !== "SUCCESS_READ_DATA" ||
      body.data?.currency !== "IRR"
    )
      throw new ApiError("پاسخ گزارش معتبر نیست.", 502);
    if (report === "accountBalances") {
      const { accounts, summary, pagination, fromDate, toDate } = body.data;
      if (
        !Array.isArray(accounts) ||
        !summary ||
        !Number.isSafeInteger(pagination?.page) ||
        !Number.isSafeInteger(pagination?.lastPage) ||
        !date(toDate) ||
        (fromDate != null && !date(fromDate))
      )
        throw new ApiError("گزارش حساب‌ها کامل نیست.", 502);
      return Response.json(
        { accounts, summary, pagination, fromDate, toDate },
        { headers: { "Cache-Control": "private, no-store" } },
      );
    }
    const { currency, asOfDate, period, summary, balances, cashFlow, checkedAt } = body.data;
    return Response.json(
      {
        currency,
        asOfDate,
        period,
        summary: access.reports ? summary : null,
        balances,
        cashFlow,
        checkedAt,
      },
      { headers: { "Cache-Control": "private, no-store" } },
    );
  } catch (error) {
    return contextErrorResponse(
      error instanceof ApiError ? error : new ApiError("ارتباط با سرویس مالی برقرار نشد.", 502),
    );
  }
}
