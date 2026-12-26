// Fictional display data only; never use this module for financial calculations.
export const demoUnits = [
  { number: "۰۱", floor: "همکف", area: "۹۰", occupancy: "ساکن دارد" },
  { number: "۰۲", floor: "اول", area: "۱۱۰", occupancy: "ساکن دارد" },
  { number: "۰۳", floor: "اول", area: "۹۵", occupancy: "خالی" },
  { number: "۰۴", floor: "دوم", area: "۱۱۰", occupancy: "ساکن دارد" },
];

export const demoNotices = [
  {
    title: "سرویس دوره‌ای آسانسور",
    text: "لطفاً هنگام سرویس، از راه‌پله استفاده کنید.",
    date: "۲۴ آذر",
    category: "نگهداری",
  },
  {
    title: "نشست همسایه‌ها",
    text: "گفت‌وگو دربارهٔ برنامه‌های ماه آیندهٔ ساختمان.",
    date: "۲۲ آذر",
    category: "جلسه",
  },
  {
    title: "نظافت فضای مشترک",
    text: "لطفاً وسایل شخصی را از مسیر راهرو جمع‌آوری کنید.",
    date: "۲۰ آذر",
    category: "اطلاع‌رسانی",
  },
];

export const demoBuilding = {
  name: "ساختمان سرو",
  totalUnits: demoUnits.length,
  residentCount: 9,
};

export const demoResident = { unitNumber: "۰۲" };
