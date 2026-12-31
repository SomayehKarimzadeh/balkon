import type { SelectedContext } from "@/types/building-context";

export const catalog = [
  ["finance.base", "امور مالی پایه", "finance"],
  ["manage_tools", "ورود اطلاعات از اکسل", "building"],
  ["resident", "مدیریت ساکنان", "building"],
  ["unit.limit", "ظرفیت واحدها", "building"],
  ["building.details", "مشخصات ساختمان", "building"],
  ["unit.details", "جزئیات واحدها", "building"],
  ["ticket", "ثبت و پیگیری درخواست", "tickets"],
  ["finance.advanced", "گزارش‌های مالی پیشرفته", "finance"],
  ["block.details", "مشخصات بلوک‌ها", "building"],
  ["board_manager", "هیئت‌مدیره", "building"],
  ["staff", "مدیریت کارکنان", "building"],
  ["bulk_sms", "پیامک گروهی", "building"],
  ["phone_book", "دفترچه تلفن", "building"],
  ["parking", "پارکینگ", "building"],
  ["car", "خودروها", "building"],
  ["store", "انباری", "building"],
  ["unit.family", "اعضای خانواده", "building"],
] as const;
const plans = new Map([
  ["BASIC", "پایه"],
  ["BRONZE", "برنزی"],
  ["SILVER", "نقره‌ای"],
  ["GOLD", "طلایی"],
]);
export function panelAccess(data: SelectedContext, now: number) {
  const sub = data.subscription;
  const valid = (end: unknown) => end == null || (typeof end === "string" && Date.parse(end) > now);
  const active = sub?.status === "ACTIVE" && valid(sub.expiresAt) && !!sub.planCode;
  const plan = active ? sub.planCode : "BASIC";
  const planName = plans.get(plan ?? "") ?? "اشتراک فعال";
  const nav = (key: string) => data.navigation?.find((n) => n.key === key)?.enabled === true;
  function required(key: string) {
    const f = data.features?.[key];
    return plans.get(String(f?.planCode)) ?? f?.plan ?? "";
  }
  function allowed(key: string, option?: string) {
    const f = data.features?.[key];
    const section = catalog.find(([id]) => id === key)?.[2];
    if (!section || !nav(section) || !f?.enabled || !valid(f.expiresAt)) return false;
    if (f.planCode !== "BASIC" && (!active || plan === "BASIC")) return false;
    if (plan === "BRONZE" && f.planCode !== "BASIC" && f.planCode !== "BRONZE") return false;
    if (option && f.config && typeof f.config === "object") {
      const config = f.config as Record<string, unknown>;
      if (option in config) return config[option] === true;
    }
    return true;
  }
  const building = nav("building");
  const buildingDetails = allowed("building.details", "basic");
  const additionalBuildingDetailsPlan = active && ["BRONZE", "SILVER", "GOLD"].includes(plan ?? "");
  const finance = allowed("finance.base");
  const tickets = allowed("ticket");
  const permission = (key: string) =>
    data.permissions === undefined
      ? undefined
      : Array.isArray(data.permissions)
        ? data.permissions.includes(key)
        : data.permissions[key];
  const unitDetails = buildingDetails && allowed("unit.details");
  return {
    planName,
    active,
    required,
    allowed,
    building,
    buildingDetails,
    buildingSchematic: allowed("building.details", "schematic"),
    additionalBuildingDetailsPlan,
    additionalBuildingDetails:
      additionalBuildingDetailsPlan && allowed("building.details", "details"),
    finance,
    tickets,
    ticketList: tickets && permission("ticket.view_any") !== false,
    chequeList: finance && permission("cheque.view") !== false,
    unitDetails,
    // The imports API authorizes this workflow directly; menu feature metadata
    // is not its permission contract.
    importUnits: data.selectedContext.mode === "MANAGEMENT",
    expense: finance && allowed("finance.base", "expenses_basic"),
    income: finance && allowed("finance.base", "income_basic"),
    charge: finance && allowed("finance.base", "charges_fixed"),
    payments: finance && allowed("finance.base", "payments"),
    statistics: finance && allowed("finance.base", "statistics_basic"),
    financeSummary:
      finance &&
      data.selectedContext.mode === "MANAGEMENT" &&
      data.selectedContext.staffRoles.some((role) =>
        ["building_manager", "accountant", "board_manager", "board_member"].includes(
          role.toLowerCase(),
        ),
      ),
    reports: finance && allowed("finance.base", "reports_basic"),
    advanced: finance && allowed("finance.advanced", "advanced"),
  };
}
export type PanelAccess = ReturnType<typeof panelAccess>;
