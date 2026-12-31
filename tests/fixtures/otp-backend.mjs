import http from "node:http";
import { handleAdminFixture, resetAdminFixture } from "./admin-backend.mjs";
let requests = [];
const saved = new Map();
let menu;
let tier;
let dashboardScenario;
let dashboardCalls = [];
let templateScenario = "csv";
let templateCalls = [];
let importScenario = "warnings";
let importCalls = [];
let buildingScenario = "normal";
let buildingCalls = [];
let buildingFeatureScenario;
let contextDelayMilliseconds = 0;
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
    if (await handleAdminFixture(req, res)) return;
    if (req.url.startsWith("/_test/building-feature/") && req.method === "POST") {
      buildingFeatureScenario = req.url.split("/").pop();
      return send(res, 200, { ok: true });
    }
    if (req.url.startsWith("/_test/current-building/") && req.method === "POST") {
      buildingScenario = req.url.split("/").pop();
      buildingCalls = [];
      return send(res, 200, { ok: true });
    }
    if (req.url === "/_test/current-building-calls") return send(res, 200, buildingCalls);
    if (req.url === "/api/v1/buildings/current") {
      buildingCalls.push({
        authorization: req.headers.authorization,
        contextCode: req.headers["x-context-code"],
      });
      if (buildingScenario === "failure")
        return send(res, 503, { success: false, message: "Internal service failure" });
      if (buildingScenario === "malformed")
        return send(res, 200, { success: true, data: { id: "test-building", unitCount: "bad" } });
      const withContact = buildingScenario === "contact";
      const emptyBuilding = buildingScenario === "empty-building";
      return send(res, 200, {
        success: true,
        statusCode: 200,
        data: {
          id: buildingScenario === "wrong-building" ? "another-building" : "test-building",
          code: "BLD-10002",
          unitCount: emptyBuilding ? 0 : 5,
          name: "ساختمان نمونه",
          nameEn: "Sample building",
          type: 1,
          typeLabel: "مسکونی",
          provinceId: 35,
          cityId: null,
          city: withContact ? "تهران" : null,
          district: null,
          address: "خیابان نمونه",
          postalCode: withContact ? "1234567890" : null,
          phone: withContact ? "02112345678" : null,
          details: {
            totalLandArea: null,
            totalBuiltArea: null,
            constructionYear: null,
            totalFloorsCount: null,
            totalUnitsCount: emptyBuilding ? 0 : 5,
            elevatorCount: 0,
            structureType: null,
            structureTypeLabel: "ناشناس",
            heatingSystem: null,
            heatingSystemLabel: "نامشخص",
            coolingSystem: null,
            coolingSystemLabel: null,
            ownershipDocumentStatus: null,
          },
          schematic:
            buildingScenario === "no-schematic"
              ? null
              : emptyBuilding
                ? []
                : [
                    {
                      id: "u1",
                      number: "101",
                      floor: 1,
                      block: { id: "b1", name: "1" },
                      occupancy: "tenant",
                    },
                    {
                      id: "u2",
                      number: "102",
                      floor: 1,
                      block: { id: "b1", name: "1" },
                      occupancy: "vacant",
                    },
                    {
                      id: "u3",
                      number: "221",
                      floor: 2,
                      block: { id: "b2", name: "2" },
                      occupancy: "owner",
                    },
                    {
                      id: "u4",
                      number: "222",
                      floor: 2,
                      block: { id: "b2", name: "2" },
                      occupancy: "vacant",
                    },
                    {
                      id: "u5",
                      number: "301",
                      floor: 1,
                      block: { id: "b3", name: "3" },
                      occupancy: "tenant",
                    },
                  ],
        },
      });
    }
    if (req.url.startsWith("/_test/import/") && req.method === "POST") {
      importScenario = req.url.split("/").pop();
      importCalls = [];
      return send(res, 200, { ok: true });
    }
    if (req.url === "/_test/import-calls") return send(res, 200, importCalls);
    if (req.url.startsWith("/api/v1/buildings/imports") && req.method === "POST") {
      const chunks = [];
      for await (const chunk of req) chunks.push(chunk);
      const body = Buffer.concat(chunks).toString("utf8");
      importCalls.push({
        path: req.url,
        body,
        contentType: req.headers["content-type"],
        authorization: req.headers.authorization,
        contextCode: req.headers["x-context-code"],
      });
      if (importScenario === "forbidden")
        return send(res, 403, { success: false, message: "اجازه ورود فایل ندارید" });
      if (importScenario === "already-completed")
        return send(res, 409, {
          success: false,
          message: "اطلاعات اولیه این ساختمان قبلاً ثبت نهایی شده است.",
          errors: [{ message: "INITIAL_IMPORT_ALREADY_COMPLETED" }],
        });
      if (req.url.endsWith("/commit")) {
        if (importScenario === "conflict")
          return send(res, 409, {
            success: false,
            message: "عضویت را اصلاح کنید",
            data: { membershipConflicts: [{}] },
          });
        return send(res, 200, { success: true, data: { status: "completed" } });
      }
      if (importScenario === "failure")
        return send(res, 422, {
          success: false,
          message: "فایل معتبر نیست",
          errors: [{ message: "ستون نام یافت نشد", row_number: 1 }],
        });
      return send(res, 201, {
        success: true,
        data: {
          id: "job-123",
          status: "parsed",
          fileName: "residents.xlsx",
          totalRows: 5,
          validRows: importScenario === "errors" ? 3 : 5,
          errorRows: importScenario === "errors" ? 2 : 0,
          hasErrors: importScenario === "errors",
          hasWarnings: true,
          errors:
            importScenario === "errors"
              ? [{ message: "موبایل مالک نامعتبر است", row_number: 2 }]
              : [],
          warnings: [{ message: "مالک نامشخص است", row_number: 6 }],
          membershipConflicts: [],
        },
      });
    }
    if (req.url === "/_test/resident-template-calls") return send(res, 200, templateCalls);
    if (req.url.startsWith("/_test/resident-template/") && req.method === "POST") {
      templateScenario = req.url.split("/").pop();
      return send(res, 200, { ok: true });
    }
    if (req.url === "/api/v1/buildings/templates/residents" && req.method === "GET") {
      templateCalls.push({
        authorization: req.headers.authorization,
        contextCode: req.headers["x-context-code"],
      });
      if (templateScenario === "error") return send(res, 503, { message: "Private diagnostic" });
      if (templateScenario === "forbidden") return send(res, 403, { message: "Forbidden" });
      if (templateScenario === "missing") return send(res, 404, { message: "Missing template" });
      if (templateScenario === "json") return send(res, 200, { success: true, data: {} });
      if (templateScenario === "html") {
        res.writeHead(200, { "Content-Type": "text/html" });
        return res.end("<html>Login</html>");
      }
      if (templateScenario === "empty") {
        res.writeHead(200, { "Content-Type": "text/csv", "Content-Length": "0" });
        return res.end();
      }
      const csv = Buffer.from("\uFEFFنام,نام خانوادگی,واحد\r\nنمونه,آزمایشی,1\r\n");
      const reply = () => {
        res.writeHead(200, {
          "Content-Type": "text/csv; charset=utf-8",
          "Content-Disposition":
            templateScenario === "unicode"
              ? "attachment; filename*=UTF-8''" + encodeURIComponent("ساکنان نمونه.csv")
              : 'attachment; filename="residents-template.csv"',
        });
        res.end(csv);
      };
      return templateScenario === "slow" ? setTimeout(reply, 650) : reply();
    }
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
    if (req.url.startsWith("/_test/context-delay/") && req.method === "POST") {
      contextDelayMilliseconds = Number(req.url.split("/").pop()) || 0;
      return send(res, 200, { ok: true });
    }
    if (req.url === "/_test/requests") return send(res, 200, requests);
    if (req.url === "/_test/reset" && req.method === "POST") {
      resetAdminFixture();
      contextDelayMilliseconds = 0;
      buildingScenario = "normal";
      buildingCalls = [];
      buildingFeatureScenario = undefined;
      requests = [];
      saved.clear();
      menu = undefined;
      tier = undefined;
      dashboardScenario = undefined;
      dashboardCalls = [];
      revokedTokens.clear();
      templateScenario = "csv";
      templateCalls = [];
      importScenario = "warnings";
      importCalls = [];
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
      if (req.method === "GET" && contextDelayMilliseconds)
        await new Promise((resolve) => setTimeout(resolve, contextDelayMilliseconds));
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
            ].flatMap((key) => {
              if (key === "unit.details" && buildingFeatureScenario === "schematic-only")
                return [[key, { enabled: false }]];
              if (key === "building.details") {
                if (buildingFeatureScenario === "schematic-only")
                  return [
                    [
                      key,
                      {
                        enabled: true,
                        planCode: "BRONZE",
                        config: { basic: false, details: false, schematic: true },
                      },
                    ],
                  ];
                if (buildingFeatureScenario === "schematic-disabled")
                  return [
                    [
                      key,
                      {
                        enabled: true,
                        planCode: "BRONZE",
                        config: { basic: true, details: true, schematic: false },
                      },
                    ],
                  ];
                if (buildingFeatureScenario === "denied")
                  return [
                    [
                      key,
                      {
                        enabled: false,
                        planCode: "BRONZE",
                        config: { basic: true, details: true, schematic: true },
                      },
                    ],
                  ];
                if (buildingFeatureScenario === "expired")
                  return [[key, { enabled: true, expiresAt: "2020-01-01T00:00:00Z" }]];
              }
              return [
                [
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
                        : key === "manage_tools" && tier === "no-import"
                          ? { bld_excel_import: false }
                          : {},
                  },
                ],
              ];
            }),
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
