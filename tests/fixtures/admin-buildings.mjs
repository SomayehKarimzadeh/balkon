export const fixtureBuildingId = "10000000-0000-4000-8000-000000000001";
export const fixturePlans = {
  basic: { id: "20000000-0000-4000-8000-000000000001", code: "BASIC", name: "پایه", level: 0 },
  bronze: { id: "20000000-0000-4000-8000-000000000002", code: "BRONZE", name: "برنزی", level: 1 },
};
let buildings = [];
let histories = new Map();
function send(
  res,
  status,
  data,
  message,
  code = status === 201 ? "CREATED" : status === 200 ? "SUCCESS_READ_DATA" : "VALIDATION_ERROR",
) {
  res.writeHead(status, { "Content-Type": "application/json" });
  res.end(
    JSON.stringify({
      success: status < 400,
      statusCode: status,
      code,
      message: message ?? "اطلاعات دریافت شد",
      data,
      errors: null,
    }),
  );
  return true;
}
function makeBuilding(id, name, city = "تهران") {
  return {
    uuid: id,
    code: "BLD-12345",
    number: null,
    name,
    nameEn: `fixture-${id.slice(-2)}`,
    type: 1,
    typeLabel: "مسکونی",
    status: "active",
    statusLabel: "فعال",
    city,
    address: "نشانی آزمایشی",
    district: null,
    phone: "02188776655",
    postalCode: null,
    totalLandArea: null,
    totalBuiltArea: null,
    constructionYear: 1400,
    totalFloorsCount: null,
    counts: { units: 0, blocks: 0, memberships: 1 },
    createdAt: "2026-12-01T10:00:00+03:30",
    updatedAt: "2026-12-01T10:00:00+03:30",
  };
}
export function resetAdminBuildings() {
  buildings = [
    makeBuilding(fixtureBuildingId, "ساختمان آزمون الف"),
    makeBuilding("10000000-0000-4000-8000-000000000002", "ساختمان آزمون ب", "یزد"),
  ];
  buildings[1].status = "waiting_setup";
  buildings[1].statusLabel = "در انتظار راه‌اندازی";
  histories = new Map([
    [
      fixtureBuildingId,
      [
        {
          id: "30000000-0000-4000-8000-000000000001",
          plan: fixturePlans.basic,
          status: "active",
          effectiveStatus: "active",
          startedAt: "2026-01-01T00:00:00+03:30",
          expiresAt: "2027-01-31T00:00:00+03:30",
          notes: "اشتراک فعلی",
        },
      ],
    ],
  ]);
}
const iso = (value) => (value == null ? null : value.replace(" ", "T") + "+03:30");
export async function handleAdminBuildings(req, res, { token, revoked, scenario, calls }) {
  const url = new URL(req.url, "http://fixture.test");
  let raw = "";
  for await (const chunk of req) raw += chunk;
  let body;
  try {
    body = raw ? JSON.parse(raw) : null;
  } catch {
    return send(res, 400, null, "اطلاعات نامعتبر است.");
  }
  calls.push({
    path: req.url,
    method: req.method,
    body,
    authorization: req.headers.authorization ?? null,
  });
  if (revoked || req.headers.authorization !== `Bearer ${token}`)
    return send(res, 401, null, "نشست ادمین معتبر نیست.");
  if (scenario === "buildings-forbidden")
    return send(res, 403, null, "اجازه مدیریت ساختمان‌ها را ندارید.");
  if (scenario === "buildings-failure") return send(res, 503, null, "Private building diagnostic");
  if (scenario === "buildings-conflict" && req.method !== "GET")
    return send(res, 409, null, "عملیات با اطلاعات فعلی ساختمان تداخل دارد.");
  if (url.pathname === "/api/v1/admin/buildings") {
    if (req.method === "GET") {
      let items = [...buildings];
      const q = url.searchParams;
      if (q.get("search"))
        items = items.filter((item) =>
          `${item.name} ${item.nameEn} ${item.code} ${item.address}`.includes(q.get("search")),
        );
      if (q.get("city")) items = items.filter((item) => item.city?.includes(q.get("city")));
      if (q.get("status")) items = items.filter((item) => item.status === q.get("status"));
      if (q.get("type")) items = items.filter((item) => String(item.type) === q.get("type"));
      const page = Number(q.get("page") || 1),
        size = Number(q.get("per_page") || 15);
      return send(
        res,
        200,
        scenario === "buildings-empty"
          ? []
          : scenario === "buildings-malformed"
            ? null
            : items.slice((page - 1) * size, page * size),
      );
    }
    if (req.method === "POST") {
      if (scenario === "building-create-failure")
        return send(res, 503, null, "Private creation failure");
      const id = `10000000-0000-4000-8000-${String(buildings.length + 1).padStart(12, "0")}`;
      const item = {
        ...makeBuilding(id, body.name, body.city),
        nameEn: body.nameEn,
        type: body.type ?? 1,
        phone: body.phone,
        address: body.address ?? null,
        status: "waiting_assign_manager",
        statusLabel: "در انتظار تعیین مدیر",
        counts: { units: 0, blocks: 0, memberships: 0 },
      };
      buildings.push(item);
      return send(res, 201, {
        id,
        ...body,
        code: item.code,
        number: null,
        unitCount: 0,
        status: item.status,
      });
    }
  }
  const parts = url.pathname.split("/").slice(5);
  const id = parts[0];
  const building = buildings.find((item) => item.uuid === id);
  if (!building) return send(res, 404, null, "ساختمان پیدا نشد.");
  if (parts.length === 1 && req.method === "GET") {
    if (scenario === "building-detail-malformed") return send(res, 200, { name: "ناقص" });
    const active = (histories.get(id) ?? []).find((item) => item.effectiveStatus === "active");
    return send(res, 200, {
      ...building,
      id,
      unitCount: building.counts.units,
      elevatorCount: 0,
      setupCompleted: building.status === "active",
      plan: active?.plan ?? null,
      primaryManager:
        building.status === "waiting_assign_manager"
          ? null
          : {
              uuid: "40000000-0000-4000-8000-000000000001",
              assignmentId: "50000000-0000-4000-8000-000000000001",
              fullName: "مدیر آزمون",
              mobile: "09100000001",
              startAt_G: "2026-01-01",
              endAt_G: null,
              verificationStatus: "pending",
            },
      nextManager: null,
      blocks: [],
      memberships: [],
    });
  }
  if (["suspend", "unsuspend"].includes(parts[1]) && req.method === "POST") {
    if (body || url.search) return send(res, 422, null, "اطلاعات اضافه مجاز نیست.");
    if (scenario === "building-action-forbidden")
      return send(res, 403, null, "اجازه تغییر وضعیت ساختمان را ندارید.");
    if (parts[1] === "suspend") {
      building.previous = building.status;
      building.status = "suspended";
      building.statusLabel = "تعلیق‌شده";
    } else {
      building.status = building.previous ?? "waiting_setup";
      building.statusLabel = building.status === "active" ? "فعال" : "در انتظار راه‌اندازی";
    }
    return send(
      res,
      200,
      {
        uuid: id,
        status: building.status,
        statusLabel: building.statusLabel,
        statusBeforeSuspension: parts[1] === "suspend" ? building.previous : null,
        updatedAt: "2026-12-31T11:00:00+03:30",
      },
      undefined,
      "UPDATED_SUCCESS",
    );
  }
  if (parts[1] === "subscriptions") {
    const items = histories.get(id) ?? [];
    histories.set(id, items);
    if (parts.length === 2 && req.method === "GET")
      return send(res, 200, scenario === "subscription-history-failure" ? null : items);
    const existing = parts[2] ? items.find((item) => item.id === parts[2]) : null;
    if (parts[2] && !existing) return send(res, 404, null, "اشتراک این ساختمان پیدا نشد.");
    if (scenario === "subscription-forbidden")
      return send(res, 403, null, "اجازه تغییر اشتراک را ندارید.");
    if (scenario === "subscription-failure")
      return send(res, 503, null, "Private subscription diagnostic");
    if (parts[3] === "cancel" && req.method === "POST") {
      if (body || url.search) return send(res, 422, null, "اطلاعات اضافه مجاز نیست.");
      if (existing.status === "expired")
        return send(res, 409, null, "اشتراک منقضی قابل ابطال نیست.");
      existing.status = "canceled";
      existing.effectiveStatus = "canceled";
      return send(res, 200, existing, undefined, "UPDATED_SUCCESS");
    }
    if (req.method === "POST" || req.method === "PATCH") {
      if (scenario === "subscription-conflict")
        return send(res, 409, null, "بازهٔ اشتراک با اشتراک دیگری در همین ساختمان هم‌پوشانی دارد.");
      if (existing && ["canceled", "expired"].includes(existing.status))
        return send(res, 409, null, "اشتراک بسته شده است.");
      if (existing?.effectiveStatus === "active" && (body.planId || body.startedAt))
        return send(res, 409, null, "پلن و شروع اشتراک جاری قابل تغییر نیست.");
      const next = {
        ...(existing ?? {
          id: `30000000-0000-4000-8000-${String(items.length + 1).padStart(12, "0")}`,
          status: "active",
          effectiveStatus: "scheduled",
          expiresAt: null,
          notes: null,
        }),
      };
      if (body.planId) {
        const plan = Object.values(fixturePlans).find((item) => item.id === body.planId);
        if (!plan) return send(res, 422, null, "پلن معتبر نیست.");
        next.plan = plan;
      }
      if (body.startedAt) next.startedAt = iso(body.startedAt);
      if ("expiresAt" in body) next.expiresAt = iso(body.expiresAt);
      if ("notes" in body) next.notes = body.notes;
      const start = Date.parse(next.startedAt),
        end = next.expiresAt ? Date.parse(next.expiresAt) : Infinity;
      if (!(end > start)) return send(res, 422, null, "زمان پایان باید بعد از شروع باشد.");
      if (
        items.some(
          (item) =>
            item.id !== next.id &&
            item.status !== "canceled" &&
            start < (item.expiresAt ? Date.parse(item.expiresAt) : Infinity) &&
            end > Date.parse(item.startedAt),
        )
      )
        return send(res, 409, null, "بازهٔ اشتراک با اشتراک دیگری در همین ساختمان هم‌پوشانی دارد.");
      if (existing) Object.assign(existing, next);
      else items.push(next);
      return send(
        res,
        existing ? 200 : 201,
        next,
        undefined,
        existing ? "UPDATED_SUCCESS" : "CREATED",
      );
    }
  }
  return send(res, 405, null, "عملیات پشتیبانی نمی‌شود.");
}
