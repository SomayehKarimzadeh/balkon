import http from "node:http";
let requests = [];
const saved = new Map();
let menu;
let tier;
let dashboardScenario;
let dashboardCalls = [];
const revokedTokens = new Set();
const availableContexts = [
  {
    contextId: "manager-id",
    contextCode: "ctx_test_management",
    mode: "MANAGEMENT",
    buildingId: "test-building",
    unitId: null,
    displayName: "ساختمان آزمایشی - مدیر ساختمان",
    relationTypes: [],
    staffRoles: ["building_manager"],
  },
  {
    contextId: "resident-id",
    contextCode: "ctx_test_resident",
    mode: "RESIDENT",
    buildingId: "test-building",
    unitId: "test-unit",
    displayName: "ساختمان آزمایشی - واحد ۱۰۲ - مستأجر",
    relationTypes: ["tenant"],
    staffRoles: [],
  },
];
const send = (res, status, body) => {
  res.writeHead(status, { "Content-Type": "application/json" });
  res.end(JSON.stringify(body));
};
http
  .createServer(async (req, res) => {
    if (req.url.startsWith("/_test/dashboard-guide/") && req.method === "POST") {
      dashboardScenario = req.url.split("/").pop();
      dashboardCalls = [];
      return send(res, 200, { ok: true });
    }
    if (req.url === "/_test/dashboard-guide-calls") return send(res, 200, dashboardCalls);
    if (
      dashboardScenario &&
      [
        "/api/v1/finance/dashboard/summary",
        "/api/v1/dashboard/overview",
        "/api/v1/finance/reports/units/debts",
        "/api/v1/finance/cheques",
        "/api/v1/tickets",
      ].some((path) => req.url.startsWith(path))
    ) {
      const url = new URL(req.url, "http://localhost"),
        p = url.searchParams;
      dashboardCalls.push({ path: url.pathname, query: Object.fromEntries(p) });
      if (!saved.get(req.headers.authorization)) return send(res, 403, { success: false });
      const unavailable = dashboardScenario === "null",
        empty = dashboardScenario === "empty";
      const base = { success: true, code: "SUCCESS_READ_DATA" };
      if (url.pathname === "/api/v1/dashboard/overview")
        return send(res, 200, {
          ...base,
          data: {
            asOfDate: "2026-12-27",
            checkedAt: "2026-12-27T10:00:00+03:30",
            openTicketCount: unavailable ? null : empty ? 0 : 4,
            building: {
              unitsCount: 40,
              occupiedUnitsCount: 32,
              needsReviewUnitsCount: 2,
              unknownOccupancyUnitsCount: 3,
              occupancyRatePercent: 80,
              peopleCountWithoutFamily: 65,
              peopleCountWithFamily: unavailable ? null : 108,
              familyMembersCount: unavailable ? null : 43,
              ownersCount: 42,
              tenantsCount: 24,
            },
          },
        });
      if (url.pathname === "/api/v1/finance/dashboard/summary")
        return send(res, 200, {
          ...base,
          data: {
            currency: "IRR",
            asOfDate: p.get("toDate") || "2026-12-27",
            checkedAt: "2026-12-27T10:00:00+03:30",
            period: {
              fromDate: p.get("fromDate") || "2026-12-01",
              toDate: p.get("toDate") || "2026-12-27",
            },
            summary: unavailable
              ? null
              : {
                  unitsCount: 40,
                  totalDebtAmount: "38000000",
                  totalOverdueAmount: "24500000",
                  debtorUnitsCount: 12,
                  overdueUnitsCount: 7,
                  charges: {
                    collectedAmount: "36000000",
                    issuedAmount: "48000000",
                    fullyPaidCount: 30,
                    issuedCount: 40,
                  },
                },
            balances: {
              totalBalanceAmount: "82500000",
              cashBalanceAmount: "0",
              bankBalanceAmount: "82500000",
              reservedChequeAmount: unavailable ? "0" : "20000000",
              balanceAfterChequeCommitmentsAmount: unavailable ? "0" : "62500000",
            },
            cashFlow: unavailable ? null : { inflowAmount: "48000000", outflowAmount: "53500000" },
          },
        });
      if (url.pathname === "/api/v1/finance/reports/units/debts")
        return send(res, 200, {
          ...base,
          data: {
            asOfDate: p.get("toDate"),
            summary: { debtorUnitsCount: 8 },
            access: { maxResults: 3, isLimited: true },
            items: empty
              ? []
              : [
                  {
                    unit: { blockName: "الف", number: "۱۰۱" },
                    debtAmount: "9007199254740993123",
                    overdueAmount: "6000000",
                    unpaidDueCount: 3,
                  },
                ],
          },
        });
      const page = Number(p.get("page"));
      if (url.pathname === "/api/v1/finance/cheques") {
        if (dashboardScenario === "partial" && page === 2 && !p.has("dueFromDate"))
          return send(res, 503, { success: false });
        const row = {
          id: `cheque-${page}`,
          direction: "issued",
          status: page === 1 ? "issued" : "partially_cleared",
          dueDate: p.get("dueFromDate") || p.get("dueToDate"),
          pendingAmount: page === 1 ? "3000000" : "2000000",
        };
        return send(res, 200, {
          ...base,
          data: {
            items: empty
              ? []
              : [
                  row,
                  ...(page === 2
                    ? [{ ...row, id: "settled", status: "cleared", pendingAmount: "9000000" }]
                    : []),
                ],
            pagination: { page, lastPage: empty ? 1 : 2 },
          },
        });
      }
      if (url.pathname === "/api/v1/tickets") {
        const status = p.get("status"),
          old = status === "in_progress" && page === 2;
        const item = {
          id: `${status}-${page}`,
          type: "request",
          title: old ? "قدیمی‌ترین درخواست واقعی" : "درخواست واقعی " + status + page,
          category: { name: "تأسیسات" },
          status,
          priority: page === 2 ? "high" : "normal",
          createdAt:
            dashboardScenario === "invalid-date"
              ? "not-a-date"
              : old
                ? "2026-12-19T23:30:00Z"
                : page === 1
                  ? "2026-12-26T09:00:00+03:30"
                  : "2026-12-20T09:00:00+03:30",
        };
        return send(res, 200, {
          ...base,
          data: {
            items: p.get("priority") === "high" && item.priority !== "high" ? [] : [item],
            pagination: { page, lastPage: 2 },
          },
        });
      }
    }
    if (req.url.startsWith("/api/v1/finance/reports/accounts/balances") && req.method === "GET") {
      const p = new URL(req.url, "http://localhost").searchParams;
      if (
        p.get("perPage") !== "20" ||
        p.has("contextCode") ||
        req.headers["x-context-code"] !== saved.get(req.headers.authorization)?.contextCode
      )
        return send(res, 403, {});
      const type = p.get("accountType"),
        page = Number(p.get("page")),
        empty = type === "cash";
      const row = {
        openingBalance: "0",
        totalIncoming: "5000",
        totalOutgoing: "1000",
        closingBalance: "4000",
      };
      return send(res, 200, {
        success: true,
        code: "SUCCESS_READ_DATA",
        data: {
          currency: "IRR",
          fromDate: p.get("fromDate"),
          toDate: p.get("toDate"),
          summary: { ...row, accountCount: empty ? 0 : 21, balanceAfterChequeCommitments: "3500" },
          accounts: empty
            ? []
            : [{ ...row, accountName: (type === "bank" ? "بانک" : "حساب") + " نمونه " + page }],
          pagination: { page, lastPage: empty ? 1 : 2 },
        },
      });
    }
    if (req.url.startsWith("/api/v1/finance/dashboard/summary") && req.method === "GET") {
      const p = new URL(req.url, "http://localhost").searchParams;
      if (req.headers.authorization !== "Bearer test-otp-token" || p.has("contextCode"))
        return send(res, 403, {});
      const toDate = p.get("toDate") || "2026-11-03";
      return send(res, 200, {
        success: true,
        code: "SUCCESS_READ_DATA",
        data: {
          currency: "IRR",
          asOfDate: toDate,
          period: {
            fromDate: p.get("fromDate") === "2000-01-01" ? "2026-01-01" : p.get("fromDate"),
            toDate,
          },
          summary:
            tier === "limited"
              ? null
              : {
                  unitsCount: 4,
                  totalDebtAmount: "10000000",
                  period: { inflowAmount: "1000000", outflowAmount: "0" },
                  charges: { issuedCount: 4, collectedAmount: "3000000" },
                },
          balances:
            tier === "basic" ? null : { totalBalanceAmount: tier === "limited" ? "0" : "30000000" },
          cashFlow: tier === "basic" ? null : { inflowAmount: "3000000", outflowAmount: "2000000" },
        },
      });
    }
    if (req.url === "/api/v1/dashboard/overview" && req.method === "GET") {
      const ctx = saved.get(req.headers.authorization);
      if (ctx?.staffRoles[0] !== "building_manager" || tier === "limited")
        return send(res, 403, {});
      return send(res, 200, {
        success: true,
        data: {
          asOfDate: "2026-12-25",
          checkedAt: "2026-12-25T20:12:27+03:30",
          building:
            tier === "bronze"
              ? {
                  unitsCount: 0,
                  peopleCountWithoutFamily: 0,
                  familyMembersCount: 0,
                  peopleCountWithFamily: 0,
                  ownersCount: 0,
                  tenantsCount: 0,
                  occupiedUnitsCount: 0,
                  occupancyRatePercent: null,
                  unknownOccupancyUnitsCount: 0,
                  needsReviewUnitsCount: 0,
                }
              : {
                  unitsCount: 4,
                  peopleCountWithoutFamily: 3,
                  ownersCount: 2,
                  tenantsCount: 2,
                  familyMembersCount: null,
                  peopleCountWithFamily: null,
                  occupiedUnitsCount: 2,
                  occupancyRatePercent: 50,
                  unknownOccupancyUnitsCount: 1,
                  needsReviewUnitsCount: 0,
                },
          openRequestsCount: tier === "bronze" ? 0 : null,
        },
      });
    }
    if (req.url === "/health") return send(res, 200, { ok: true });
    if (req.url === "/_test/requests") return send(res, 200, requests);
    if (req.url === "/_test/reset" && req.method === "POST") {
      requests = [];
      saved.clear();
      menu = undefined;
      tier = undefined;
      dashboardScenario = undefined;
      dashboardCalls = [];
      revokedTokens.clear();
      return send(res, 200, { ok: true });
    }
    if (req.url.startsWith("/_test/tier/") && req.method === "POST") {
      tier = req.url.split("/").pop();
      return send(res, 200, { ok: true });
    }
    if (req.url === "/_test/navigation" && req.method === "POST") {
      let input = "";
      for await (const chunk of req) input += chunk;
      menu = JSON.parse(input);
      return send(res, 200, { ok: true });
    }
    if (
      !(req.method === "GET" && req.url === "/api/v1/contexts") &&
      !(
        req.method === "POST" &&
        [
          "/api/v1/auth/otp",
          "/api/v1/auth/login",
          "/api/v1/auth/me",
          "/api/v1/auth/logout",
          "/api/v1/contexts/select",
        ].includes(req.url)
      )
    )
      return send(res, 404, { message: "Unknown mock route" });
    let text = "";
    for await (const chunk of req) text += chunk;
    const body = text ? JSON.parse(text) : null;
    requests.push({
      method: req.method,
      path: req.url,
      body,
      contentType: req.headers["content-type"],
      accept: req.headers.accept,
      ...(req.url === "/api/v1/auth/me" ||
      req.url === "/api/v1/auth/logout" ||
      req.url.startsWith("/api/v1/contexts")
        ? { authorization: req.headers.authorization }
        : {}),
    });
    if (req.url === "/api/v1/auth/logout") {
      const token = req.headers.authorization;
      if (token === "Bearer test-logout-error")
        return send(res, 503, { success: false, message: "Private upstream diagnostic" });
      if (
        !["Bearer test-otp-token", "Bearer test-token"].includes(token) ||
        revokedTokens.has(token)
      )
        return send(res, 401, {
          success: false,
          code: "UNAUTHORIZED",
          message: "احراز هویت لازم است",
        });
      revokedTokens.add(token);
      return send(res, 200, {
        success: true,
        statusCode: 200,
        code: "LOGOUT_SUCCESS",
        message: "خروج با موفقیت انجام شد",
        data: null,
        errors: null,
      });
    }
    if (revokedTokens.has(req.headers.authorization))
      return send(res, 401, {
        success: false,
        code: "UNAUTHORIZED",
        message: "احراز هویت لازم است",
      });
    if (req.url.startsWith("/api/v1/contexts")) {
      const token = req.headers.authorization;
      if (
        ![
          "Bearer test-otp-token",
          "Bearer test-token",
          "Bearer test-empty-contexts",
          "Bearer test-suspended-context",
          "Bearer test-multi-manager",
        ].includes(token)
      )
        return send(res, 401, {
          success: false,
          code: "UNAUTHORIZED",
          message: "احراز هویت لازم است",
        });
      const list =
        token === "Bearer test-multi-manager"
          ? [
              availableContexts[0],
              {
                ...availableContexts[0],
                contextCode: "ctx_example_other",
                contextId: "ctx_example_other",
                buildingId: "other",
                displayName: "ساختمان دوم",
              },
            ]
          : token === "Bearer test-empty-contexts"
            ? []
            : availableContexts;
      const selectedContext =
        req.method === "GET"
          ? (saved.get(token) ?? null)
          : list.find((item) => item.contextCode === body?.contextCode);
      if (req.method === "POST" && (token === "Bearer test-suspended-context" || !selectedContext))
        return send(res, 403, {
          success: false,
          code: "FORBIDDEN",
          message: "عضویت یا دسترسی ساختمان معتبر نیست.",
        });
      if (req.method === "POST") {
        saved.set(token, selectedContext);
        if (token === "Bearer test-multi-manager")
          tier = selectedContext.buildingId === "other" ? "bronze" : undefined;
      }
      return send(res, 200, {
        success: true,
        statusCode: 200,
        code: "SUCCESS_READ_DATA",
        message: "ok",
        meta: { timestamp: new Date().toISOString(), requestId: null },
        errors: null,
        data: {
          person: { id: "test-user-1", displayName: "کاربر آزمایشی", avatar: null },
          selectedContext,
          availableContexts: list,
          subscription: {
            limits: { units: 24 },
            status: tier ? "ACTIVE" : "INACTIVE",
            planCode: tier === "basic" ? "BASIC" : tier ? "BRONZE" : null,
            expiresAt: tier === "expired" ? "2020-01-01T00:00:00Z" : null,
          },
          features: Object.fromEntries(
            [
              "finance.base",
              "manage_tools",
              "ticket",
              "unit.details",
              "building.details",
              "finance.advanced",
              "parking",
            ].map((key) => [
              key,
              {
                enabled: !!tier && !(tier === "limited" && key === "ticket"),
                planCode: ["finance.base", "manage_tools"].includes(key) ? "BASIC" : "BRONZE",
                config:
                  key === "finance.base"
                    ? {
                        income_basic: tier !== "limited",
                        reports_basic: tier !== "limited",
                        statistics_basic: tier !== "limited",
                      }
                    : {},
              },
            ]),
          ),
          navigation:
            menu ??
            ["home", "building", "finance", "tickets", "more"].map((key, i) => ({
              key,
              titleFa: ["خانه", "ساختمان", "امور مالی", "درخواست‌ها", "بیشتر"][i],
              enabled: !!tier || key === "home" || key === "more",
              order: (i + 1) * 10,
            })),
        },
      });
    }
    if (req.url === "/api/v1/auth/me") {
      const token = req.headers.authorization;
      if (token === "Bearer test-forbidden")
        return send(res, 403, { success: false, code: "FORBIDDEN", message: "دسترسی غیرمجاز" });
      if (token === "Bearer test-server-error")
        return send(res, 503, { success: false, message: "Private upstream diagnostic" });
      if (!["Bearer test-otp-token", "Bearer test-token"].includes(token))
        return send(res, 401, {
          success: false,
          code: "UNAUTHORIZED",
          message: "احراز هویت ناموفق",
        });
      return send(res, 200, {
        success: true,
        statusCode: 200,
        code: "SUCCESS",
        message: "عملیات با موفقیت انجام شد",
        data: {
          id: "test-user-1",
          firstName: "کاربر",
          lastName: "آزمایشی",
          nationalCode: null,
          mobile: "09123456789",
          mobile2: null,
          roles: ["مدیر ساختمان"],
          roles2: [],
          phone: null,
          email: "profile@example.test",
          birthDate: null,
          gender: 2,
          description: null,
          avatarUrl: null,
          status: 1,
          settingsJson: { language: "fa" },
          privateField: "internal-only",
        },
        errors: null,
      });
    }
    if (req.url === "/api/v1/auth/login") {
      if (body.mobile === "09123456789" && body.password === "222222") {
        res.setHeader("Set-Cookie", "upstream_session=unused; Path=/; HttpOnly");
        return send(res, 200, {
          success: true,
          message: "ورود بدون توکن",
          data: null,
        });
      }
      if (body.mobile === "09123456789" && body.password === "654987") {
        return send(res, 200, {
          success: true,
          statusCode: 200,
          code: "LOGIN_SUCCESS",
          message: "کد تأیید شد.",
          data: { accessToken: "test-otp-token" },
          errors: null,
        });
      }
      if (body.mobile === "09123456789" && body.password === "111111")
        return send(res, 401, {
          success: false,
          statusCode: 401,
          code: "UNAUTHORIZED",
          message: "احراز هویت ناموفق",
          data: null,
          errors: null,
        });
      if (body.mobile === "09123456789" && body.password === "654321") {
        return send(res, 200, {
          success: true,
          statusCode: 200,
          code: "LOGIN_SUCCESS",
          message: "ورود در آزمون انجام شد.",
          data: { accessToken: "test-token" },
          errors: null,
        });
      }
      return send(res, 404, {
        success: false,
        statusCode: 404,
        code: "USER_NOT_FOUND",
        message: "کاربر یافت نشد",
        data: null,
        errors: null,
      });
    }
    const success = {
      success: true,
      statusCode: 200,
      code: "OTP_SEND",
      message: "کد تأیید در آزمون ارسال شد.",
      data: null,
      errors: null,
      meta: { requestId: null },
    };
    switch (body.mobile) {
      case "09123456780":
        return send(res, 422, { message: "شماره در آزمون پذیرفته نشد." });
      case "09123456781":
        return send(res, 503, { message: "Private upstream diagnostic" });
      case "09123456782":
        return send(res, 200, { success: false, message: "ارسال کد در آزمون انجام نشد." });
      case "09123456783":
        res.writeHead(200, { "Content-Type": "text/html" });
        return res.end("<h1>Unexpected upstream</h1>");
      case "09123456784":
        return send(res, 200, { ...success, code: "UNEXPECTED" });
      case "09123456785":
        return send(res, 429, { message: "لطفاً کمی بعد دوباره تلاش کنید." });
      case "09123456786":
        return setTimeout(() => send(res, 200, success), 650);
      default:
        return send(res, 200, success);
    }
  })
  .listen(3101, "127.0.0.1", () => console.log("Local OTP mock ready; no SMS is sent."));
