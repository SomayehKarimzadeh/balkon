import { fixturePlans, handleAdminBuildings, resetAdminBuildings } from "./admin-buildings.mjs";
let scenario = "normal";
let calls = [];
let revoked = false;
let buildingRequests = [];
const token = "fixture-admin-access-token";
const mobile = "09123456789";

export function resetAdminFixture() {
  resetAdminBuildings();
  scenario = "normal";
  calls = [];
  revoked = false;
  buildingRequests = [
    {
      uuid: "fixture-request-1",
      fullName: "متقاضی آزمایشی",
      Mobile: "09123456780",
      building: "ساختمان درخواست الف",
      location: "مدیر ساختمان",
      address: "نشانی آزمایشی",
      date: "1405-09-12 15:20",
      status: null,
      statusUpdatedAt: null,
    },
    {
      uuid: "fixture-request-2",
      fullName: "متقاضی دوم",
      Mobile: "09123456781",
      building: "ساختمان درخواست ب",
      location: null,
      address: null,
      date: "1405-10-10 11:26",
      status: null,
      statusUpdatedAt: null,
    },
  ];
}
function send(res, status, body) {
  res.writeHead(status, { "Content-Type": "application/json" });
  res.end(JSON.stringify(body));
  return true;
}
function profile() {
  return {
    user: {
      uuid: "fixture-admin-user",
      firstName: null,
      lastName: null,
      fullName: "",
      mobile,
      username: mobile,
      email: null,
      isActiveAccount: scenario !== "inactive",
      createdAt: "2026-09-13T00:45:51+03:30",
      lastLoginAt: null,
      lastLoginIp: "private-ip",
    },
    person: {
      uuid: "fixture-admin-person",
      firstName: "مدیر",
      lastName: "آزمایشی",
      fullName: "مدیر آزمایشی",
      mobile,
      email: "admin@example.test",
      nationalCode: "0012345678",
      phone: null,
      birthDate: null,
      genderLabel: null,
      description: null,
    },
    systemRoles: [
      {
        uuid: "fixture-role",
        name: "سوپر ادمین",
        code: "super_admin",
        isActive: true,
        startsAt: "2026-09-20 13:36:34",
        endsAt: "2028-09-27 13:36:34",
      },
    ],
    buildingMemberships: [{ uuid: "private-building-id" }],
    meta: { isAdmin: scenario !== "not-admin", hasBuildingRoles: true },
  };
}

export async function handleAdminFixture(req, res) {
  if (req.url.startsWith("/_test/admin/scenario/") && req.method === "POST") {
    scenario = req.url.split("/").pop();
    return send(res, 200, { ok: true });
  }
  if (req.url === "/_test/admin/requests") return send(res, 200, calls);
  if (req.url.startsWith("/api/v1/admin/buildings"))
    return handleAdminBuildings(req, res, { token, revoked, scenario, calls });
  if (
    !req.url.startsWith("/api/v1/admin/auth/") &&
    req.url !== "/api/v1/admin/dashboard" &&
    req.url !== "/api/v1/admin/building-subscriptions/options" &&
    req.url !== "/api/v1/admin/building_request" &&
    req.url !== "/api/v1/building_request" &&
    !/^\/api\/v1\/admin\/building_request\/[^/]+\/status$/.test(req.url)
  )
    return false;
  let input = "";
  for await (const chunk of req) input += chunk;
  let body;
  try {
    body = input ? JSON.parse(input) : null;
  } catch {
    return send(res, 400, { success: false });
  }
  calls.push({
    path: req.url,
    method: req.method,
    body,
    authorization: req.headers.authorization ?? null,
  });

  if (req.url === "/api/v1/admin/building-subscriptions/options" && req.method === "GET") {
    if (revoked || req.headers.authorization !== `Bearer ${token}`)
      return send(res, 401, { success: false, message: "نشست ادمین معتبر نیست." });
    if (scenario === "plans-forbidden")
      return send(res, 403, { success: false, message: "اجازه مشاهده پلن‌های اشتراک را ندارید." });
    if (scenario === "plans-failure")
      return send(res, 503, { success: false, message: "Private plan diagnostic" });
    if (scenario === "plans-slow") await new Promise((resolve) => setTimeout(resolve, 600));
    const plans = [fixturePlans.bronze, fixturePlans.basic];
    return send(res, 200, {
      success: true,
      statusCode: 200,
      code: "SUCCESS_READ_DATA",
      data:
        scenario === "plans-empty"
          ? []
          : scenario === "plans-null"
            ? null
            : scenario === "plans-malformed"
              ? [{ ...plans[0], level: "1" }]
              : scenario === "plans-duplicate"
                ? [plans[0], plans[0]]
                : scenario === "plans-extra"
                  ? [
                      ...plans,
                      {
                        id: "fixture-plan-custom",
                        code: "CUSTOM",
                        name: "اشتراک سفارشی",
                        level: 4,
                      },
                    ]
                  : plans,
    });
  }

  const statusRoute = req.url.match(/^\/api\/v1\/admin\/building_request\/([^/]+)\/status$/);
  if (statusRoute && req.method === "PATCH") {
    if (revoked || req.headers.authorization !== `Bearer ${token}`)
      return send(res, 401, { success: false, message: "نشست ادمین معتبر نیست." });
    if (scenario === "request-status-forbidden")
      return send(res, 403, { success: false, message: "اجازه تغییر وضعیت درخواست را ندارید." });
    if (scenario === "request-status-failure")
      return send(res, 503, { success: false, message: "Private status diagnostic" });
    if (body?.status !== 1) return send(res, 422, { success: false, message: "وضعیت معتبر نیست." });
    const item = buildingRequests.find((item) => item.uuid === statusRoute[1]);
    if (!item) return send(res, 404, { success: false });
    item.status = "تایید شده";
    item.statusUpdatedAt = "1405-10-10 12:20";
    return send(res, 200, { success: true, statusCode: 200, code: "UPDATED_SUCCESS", data: null });
  }

  if (req.url === "/api/v1/admin/building_request") {
    if (req.method === "GET" && (revoked || req.headers.authorization !== `Bearer ${token}`))
      return send(res, 401, { success: false, message: "نشست ادمین معتبر نیست." });
    if (req.method === "GET") {
      if (scenario === "requests-failure")
        return send(res, 503, { success: false, message: "Private requests diagnostic" });
      return send(res, 200, {
        success: true,
        statusCode: 200,
        code: "SUCCESS_READ_DATA",
        data:
          scenario === "requests-empty"
            ? []
            : scenario === "requests-malformed"
              ? {}
              : buildingRequests,
      });
    }
  }
  if (req.url === "/api/v1/building_request") {
    if (req.method === "POST") {
      if (scenario === "request-create-failure")
        return send(res, 503, { success: false, message: "Private creation diagnostic" });
      if (scenario === "request-create-rejected")
        return send(res, 422, { success: false, message: "اطلاعات متقاضی پذیرفته نشد." });
      if (scenario === "request-slow") await new Promise((resolve) => setTimeout(resolve, 400));
      buildingRequests.push({
        uuid: `fixture-request-${buildingRequests.length + 1}`,
        fullName: body.fullName,
        Mobile: body.mobile,
        building: body.building,
        location: body.position || null,
        address: body.address || null,
        date: "1405-10-10 12:10",
        status: null,
        statusUpdatedAt: null,
      });
      return send(res, 201, {
        success: true,
        statusCode: 201,
        code: "CREATED",
        message: "درخواست ثبت شد؛ منتظر تأیید باشید.",
        data: null,
      });
    }
  }
  if (req.url === "/api/v1/admin/dashboard" && req.method === "GET") {
    if (revoked || req.headers.authorization !== `Bearer ${token}`)
      return send(res, 401, { success: false, message: "نشست ادمین معتبر نیست." });
    if (scenario === "dashboard-failure")
      return send(res, 503, { success: false, message: "Private dashboard diagnostic" });
    const empty = scenario === "dashboard-empty";
    const missing = scenario === "dashboard-unavailable";
    const first = {
      id: "dashboard-b1",
      name: "ساختمان آزمون الف",
      managerName: "مدیر آزمایشی",
      status: { code: "pending", label: "در انتظار" },
      createdAt: null,
    };
    const second = {
      id: "dashboard-b2",
      name: "ساختمان آزمون ب",
      managerName: null,
      status: { code: "unknown", label: "نامشخص" },
      createdAt: "2026-09-14T21:36:09+03:30",
    };
    const third = {
      id: "dashboard-b3",
      name: "ساختمان آزمون ج",
      managerName: null,
      status: { code: "pending", label: "در انتظار" },
      createdAt: null,
    };
    const data = {
      summary: missing
        ? null
        : {
            totalBuildings: empty ? 0 : 3,
            buildingsNeedAttention: empty ? 0 : 3,
            totalPeople: empty ? 0 : 15,
            totalBuildingManagers: empty ? 0 : 1,
          },
      attention: missing
        ? null
        : {
            waitingForCompletion: { count: empty ? 0 : 1, items: empty ? [] : [first] },
            withoutManager: { count: empty ? 0 : 2, items: empty ? [] : [second, third] },
          },
      recentBuildings: missing ? null : empty ? [] : [second, third, first],
      requestedBuildings: missing ? null : [],
    };
    if (scenario === "dashboard-malformed") data.summary.totalPeople = "invalid";
    if (scenario === "dashboard-partial") data.attention.withoutManager.count = 12;
    return send(res, 200, { success: true, statusCode: 200, code: "SUCCESS_READ_DATA", data });
  }

  if (req.url.endsWith("/otp") && req.method === "POST") {
    if (scenario === "otp-rate-limit")
      return send(res, 429, {
        success: false,
        message: "درخواست‌های زیادی ارسال شده است؛ کمی صبر کنید.",
      });
    if (
      scenario === "otp-failure" ||
      body?.mobile !== mobile ||
      !["fixture-admin-password", " fixture-admin-password "].includes(body?.password)
    )
      return send(res, 401, {
        success: false,
        message: "اطلاعات ورود صحیح نیست.",
        errors: [{ message: "INTERNAL_AUTH_DIAGNOSTIC" }],
      });
    if (scenario === "otp-slow") await new Promise((resolve) => setTimeout(resolve, 400));
    return send(res, 200, {
      success: true,
      statusCode: 200,
      code:
        scenario === "otp-bad-contract"
          ? "UNEXPECTED"
          : scenario === "otp-send"
            ? "OTP_SEND"
            : "OTP_SENT",
      message: "کد در آزمون درخواست شد.",
      data: null,
      errors: null,
    });
  }
  if (req.url.endsWith("/login") && req.method === "POST") {
    if (body?.mobile !== mobile || body?.password !== "48275")
      return send(res, 401, {
        success: false,
        message: "کد تأیید نادرست یا منقضی شده است.",
        errors: [{ message: "INTERNAL_OTP_DIAGNOSTIC" }],
      });
    return send(res, 200, {
      success: true,
      statusCode: 200,
      code: "LOGIN_SUCCESS",
      message: "ورود تأیید شد.",
      data: scenario === "login-no-token" ? null : { accessToken: token },
      errors: null,
    });
  }
  if (req.url.endsWith("/getProfile") && req.method === "GET") {
    if (revoked || req.headers.authorization !== `Bearer ${token}`)
      return send(res, 401, { success: false, message: "نشست ادمین معتبر نیست." });
    if (scenario === "profile-failure")
      return send(res, 503, { success: false, message: "Private database diagnostic" });
    return send(res, 200, {
      success: true,
      statusCode: 200,
      code: "SUCCESS",
      message: "عملیات انجام شد.",
      data: scenario === "profile-malformed" ? {} : profile(),
    });
  }
  if (req.url.endsWith("/logout") && req.method === "POST") {
    if (scenario === "logout-failure")
      return send(res, 503, { success: false, message: "Private logout diagnostic" });
    if (revoked || req.headers.authorization !== `Bearer ${token}`)
      return send(res, 401, { success: false, message: "نشست منقضی شده است." });
    revoked = true;
    return send(res, 200, {
      success: true,
      statusCode: 200,
      code: "LOGOUT_SUCCESS",
      message: "خروج انجام شد.",
      data: null,
    });
  }
  return send(res, 404, { success: false });
}
