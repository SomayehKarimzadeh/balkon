export const buildingStatuses = [
  ["waiting_assign_manager", "در انتظار تعیین مدیر"],
  ["waiting_setup", "در انتظار راه‌اندازی"],
  ["active", "فعال"],
  ["suspended", "تعلیق‌شده"],
  ["archived", "بایگانی‌شده"],
] as const;
export const buildingTypes = [
  [1, "مسکونی"],
  [2, "تجاری"],
  [3, "اداری"],
  [4, "مختلط"],
  [5, "صنعتی"],
  [100, "سایر"],
] as const;
export const buildingSorts = [
  ["created_at", "زمان ثبت"],
  ["updated_at", "آخرین ویرایش"],
  ["name_en", "نام انگلیسی"],
  ["number", "شماره ساختمان"],
  ["province_id", "استان"],
  ["city_id", "شهر"],
  ["construction_year", "سال ساخت"],
] as const;
