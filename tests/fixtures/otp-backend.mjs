import http from "node:http";
let requests = [];
const saved = new Map();
let menu;
let tier;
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
