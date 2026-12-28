import "server-only";
import { cookies } from "next/headers";
import { getApiUrl, API_ENDPOINTS } from "@/config/api";
import { ApiError } from "@/services/api-error";
import { fetchContexts, contextErrorResponse } from "./contexts.service";
import { panelAccess } from "@/features/dashboard/shell/panel-access";
import { integerAmount, localDay, shiftDay, validCount } from "@/lib/dashboard-metrics";

type Row = Record<string, unknown>;
function record(value: unknown): Row {
  if (!value || typeof value !== "object" || Array.isArray(value))
    throw new ApiError("پاسخ گزارش معتبر نیست.", 502);
  return value as Row;
}
function validDate(value: unknown): value is string {
  return (
    typeof value === "string" &&
    /^\d{4}-\d{2}-\d{2}$/.test(value) &&
    Number.isFinite(Date.parse(value)) &&
    new Date(value).toISOString().slice(0, 10) === value
  );
}

export async function dashboardReport(
  request: Request,
  section: "overview" | "debts" | "cheques" | "requests",
) {
  try {
    const token = (await cookies()).get("balkon_token")?.value;
    if (!token) throw new ApiError("وارد حساب شوید.", 401);
    const params = new URL(request.url).searchParams;
    const { data: context } = await fetchContexts(token);
    if (
      context.selectedContext?.mode !== "MANAGEMENT" ||
      context.selectedContext.contextCode !== params.get("contextCode")
    )
      throw new ApiError("ساختمان انتخاب‌شده را بررسی کنید.", 403);
    const access = panelAccess(
      { ...context, selectedContext: context.selectedContext },
      Date.now(),
    );
    if ((section === "cheques" || section === "debts") && !access.financeSummary)
      throw new ApiError("این گزارش برای حساب شما فعال نیست.", 403);
    if (section === "requests" && !access.ticketList)
      throw new ApiError("درخواست‌ها برای حساب شما فعال نیست.", 403);
    if (section === "cheques" && !access.chequeList)
      throw new ApiError("دسترسی مشاهده چک‌ها فعال نیست.", 403);
    const until = params.get("toDate");
    if (until !== null && !validDate(until)) throw new ApiError("تاریخ معتبر وارد کنید.", 422);
    if (params.has("priority") && params.get("priority") !== "high")
      throw new ApiError("اولویت معتبر نیست.", 422);

    async function read(endpoint: string, query: Record<string, string> = {}) {
      const url = getApiUrl(endpoint);
      for (const [key, value] of Object.entries(query)) url.searchParams.set(key, value);
      const response = await fetch(url, {
        headers: {
          Accept: "application/json",
          Authorization: `Bearer ${token}`,
          "X-Context-Code": context.selectedContext!.contextCode,
        },
        cache: "no-store",
        redirect: "error",
        signal: AbortSignal.timeout(15000),
      });
      if (!response.ok) throw new ApiError("گزارش دریافت نشد.", response.status);
      const body = record(await response.json());
      if (body.success !== true) throw new ApiError("پاسخ گزارش معتبر نیست.", 502);
      return record(body.data);
    }
    async function allPages(endpoint: string, query: Record<string, string>) {
      const items: Row[] = [];
      let lastPage = 1;
      for (let page = 1; page <= lastPage; page++) {
        const data = await read(endpoint, { ...query, page: String(page), perPage: "100" });
        const pagination = record(data.pagination);
        if (
          !Array.isArray(data.items) ||
          !validCount(pagination.lastPage) ||
          pagination.lastPage < 1 ||
          pagination.lastPage > 1000 ||
          pagination.page !== page
        )
          throw new ApiError("صفحه‌بندی گزارش معتبر نیست.", 502);
        if (page > 1 && pagination.lastPage !== lastPage)
          throw new ApiError("گزارش هنگام دریافت تغییر کرد؛ دوباره تلاش کنید.", 502);
        lastPage = pagination.lastPage;
        items.push(...data.items.map(record));
      }
      return items;
    }

    let result: unknown;
    if (section === "overview") {
      const data = await read(API_ENDPOINTS.dashboardOverview);
      const ticketCount = Object.hasOwn(data, "openTicketCount")
        ? data.openTicketCount
        : (data.openRequestsCount ?? null);
      if (ticketCount !== null && !validCount(ticketCount))
        throw new ApiError("شمارنده درخواست‌ها معتبر نیست.", 502);
      result = {
        building: data.building ?? null,
        asOfDate: data.asOfDate,
        checkedAt: data.checkedAt,
        openTicketCount: ticketCount,
      };
    } else if (section === "debts") {
      const data = await read(API_ENDPOINTS.unitDebts, {
        dueType: "charge",
        sort: "debt_desc",
        page: "1",
        perPage: "3",
        ...(until ? { toDate: until } : {}),
      });
      if (!Array.isArray(data.items)) throw new ApiError("گزارش بدهکاران معتبر نیست.", 502);
      result = {
        items: data.items.slice(0, 3).map((value) => {
          const item = record(value),
            unit = record(item.unit);
          if (
            integerAmount(item.debtAmount) === null ||
            integerAmount(item.overdueAmount) === null ||
            !validCount(item.unpaidDueCount)
          )
            throw new ApiError("مبلغ گزارش بدهکاران معتبر نیست.", 502);
          return {
            unit: { blockName: unit.blockName, number: unit.number },
            debtAmount: item.debtAmount,
            overdueAmount: item.overdueAmount,
            unpaidDueCount: item.unpaidDueCount,
          };
        }),
        summary: data.summary,
        access: data.access,
        asOfDate: data.asOfDate,
      };
    } else if (section === "cheques") {
      const today = localDay(new Date().toISOString())!;
      const ranges = [
        { key: "overdue", label: "سررسیدگذشته", to: shiftDay(today, -1) },
        { key: "today", label: "سررسید امروز", from: today, to: today },
        {
          key: "nextWeek",
          label: "سررسید ۷ روز آینده",
          from: shiftDay(today, 1),
          to: shiftDay(today, 7),
        },
      ];
      result = {
        checkedAt: new Date().toISOString(),
        ranges: await Promise.all(
          ranges.map(async (range) => {
            try {
              const items = await allPages(API_ENDPOINTS.cheques, {
                direction: "issued",
                dueToDate: range.to,
                ...(range.from ? { dueFromDate: range.from } : {}),
              });
              const openStates = new Set(["held", "issued", "in_collection", "partially_cleared"]);
              const seen = new Set<string>();
              let amount = BigInt(0),
                count = 0;
              for (const item of items) {
                if (
                  typeof item.status !== "string" ||
                  item.direction !== "issued" ||
                  !validDate(item.dueDate)
                )
                  throw new ApiError("اطلاعات چک‌ها کامل نیست.", 502);
                if (
                  !openStates.has(item.status) ||
                  item.dueDate > range.to ||
                  (range.from && item.dueDate < range.from)
                )
                  continue;
                const pending = integerAmount(item.pendingAmount);
                if (pending === null || pending < BigInt(0))
                  throw new ApiError("مانده چک معتبر نیست.", 502);
                if (typeof item.id === "string") {
                  if (seen.has(item.id)) continue;
                  seen.add(item.id);
                }
                amount += pending;
                count++;
              }
              return { ...range, status: "ready", count, amount: amount.toString() };
            } catch (error) {
              if (error instanceof ApiError && [401, 403].includes(error.status))
                return { ...range, status: "unavailable" };
              return { ...range, status: "unknown" };
            }
          }),
        ),
      };
    } else {
      // Check the overview count before requesting ticket lists; null means unavailable.
      const overview = await read(API_ENDPOINTS.dashboardOverview);
      const count = Object.hasOwn(overview, "openTicketCount")
        ? overview.openTicketCount
        : overview.openRequestsCount;
      if (!validCount(count)) throw new ApiError("درخواست‌ها برای حساب شما فعال نیست.", 403);
      if (count === 0) result = { items: [], totalCount: 0, checkedAt: overview.checkedAt };
      else {
        const lists = await Promise.all(
          ["new", "in_progress"].map((status) =>
            allPages(API_ENDPOINTS.tickets, {
              type: "request",
              status,
              ...(params.get("priority") === "high" ? { priority: "high" } : {}),
            }),
          ),
        );
        const unique = new Map<string, Row>();
        for (const item of lists.flat()) {
          if (typeof item.type === "string" && item.type !== "request") continue;
          if (
            typeof item.id !== "string" ||
            typeof item.title !== "string" ||
            typeof item.createdAt !== "string" ||
            !Number.isFinite(Date.parse(item.createdAt)) ||
            !["new", "in_progress"].includes(String(item.status))
          )
            throw new ApiError("اطلاعات درخواست‌ها کامل نیست.", 502);
          if (params.get("priority") === "high" && item.priority !== "high") continue;
          unique.set(item.id, {
            id: item.id,
            title: item.title,
            category:
              item.category &&
              typeof item.category === "object" &&
              typeof (item.category as Row).name === "string"
                ? { name: (item.category as Row).name }
                : null,
            priority: item.priority,
            status: item.status,
            createdAt: item.createdAt,
          });
        }
        result = {
          items: [...unique.values()].sort(
            (a, b) => Date.parse(String(b.createdAt)) - Date.parse(String(a.createdAt)),
          ),
          totalCount: count,
          checkedAt: overview.checkedAt,
        };
      }
    }
    return Response.json(result, { headers: { "Cache-Control": "private, no-store" } });
  } catch (error) {
    return contextErrorResponse(
      error instanceof ApiError ? error : new ApiError("ارتباط با سرویس گزارش برقرار نشد.", 502),
    );
  }
}
