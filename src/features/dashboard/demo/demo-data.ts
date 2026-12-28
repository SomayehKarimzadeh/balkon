// Fictional amounts are in tomans. These records never authorize a real operation.
export type ResidentKind = "owner" | "tenant";
export type TicketStatus = "باز" | "در حال بررسی" | "در حال انجام" | "برنامه‌ریزی شده" | "بسته شده";
export type DemoTicket = {
  id: string;
  title: string;
  category: string;
  unit: number;
  author: string;
  date: string;
  status: TicketStatus;
  urgent: boolean;
  description: string;
};

export const building = {
  name: "مجتمع مسکونی الماس",
  address: "تهران، زعفرانیه، کوچه یاس ۱۲",
  units: 24,
  floors: 8,
  occupied: 18,
  owners: 12,
  tenants: 6,
  manager: "علیرضا کاظمی",
  balance: 48_500_000,
  bank: 44_000_000,
  cash: 4_500_000,
};

export const residents = {
  owner: {
    name: "علی رضایی",
    initials: "ع ر",
    role: "مالک",
    unit: 3,
    floor: 1,
    area: 110,
    debt: 2_400_000,
    charge: "شارژ خرداد و سهم تعمیرات",
  },
  tenant: {
    name: "مریم حسینی",
    initials: "م ح",
    role: "مستأجر",
    unit: 5,
    floor: 2,
    area: 95,
    debt: 1_800_000,
    charge: "شارژ جاری خرداد",
  },
} as const;

export const debtors = [
  { name: "مریم حسینی", unit: 5, months: 3, amount: 1_800_000, reminders: 1 },
  { name: "کامران رضایی", unit: 9, months: 2, amount: 1_200_000, reminders: 0 },
  { name: "علی رضایی", unit: 3, months: 4, amount: 2_400_000, reminders: 2 },
];

export const units = Array.from({ length: 24 }, (_, i) => {
  const number = i + 1;
  return {
    number,
    floor: Math.floor(i / 3) + 1,
    area: number === 5 ? 95 : 110,
    occupancy: number > 18 ? "خالی" : number === 5 || number >= 14 ? "مستأجر ساکن" : "مالک ساکن",
    name:
      number === 3
        ? residents.owner.name
        : number === 5
          ? residents.tenant.name
          : number === 9
            ? "کامران رضایی"
            : number > 18
              ? "—"
              : `ساکن واحد ${number.toLocaleString("fa-IR")}`,
  };
});

export const initialTickets: DemoTicket[] = [
  {
    id: "1001",
    title: "نشتی لوله آب گرم حمام",
    category: "تأسیسات",
    unit: 12,
    author: "خانم احمدی",
    date: "۳ ساعت پیش",
    status: "باز",
    urgent: true,
    description: "از لوله آب گرم حمام نشتی دیده می‌شود. برای بررسی به مسئول تأسیسات اطلاع داده شد.",
  },
  {
    id: "1002",
    title: "قطع برق مشاعات راه‌پله",
    category: "برق",
    unit: 8,
    author: "آقای موسوی",
    date: "۵ ساعت پیش",
    status: "در حال بررسی",
    urgent: true,
    description: "روشنایی راه‌پله طبقه سوم قطع شده و نیاز به بررسی برق‌کار دارد.",
  },
  {
    id: "1003",
    title: "سرویس دوره‌ای کولر پشت‌بام",
    category: "نگهداری",
    unit: 1,
    author: "مدیریت ساختمان",
    date: "موعد: فردا",
    status: "برنامه‌ریزی شده",
    urgent: false,
    description: "سرویس دوره‌ای تجهیزات سرمایشی در برنامه نگهداری این هفته قرار دارد.",
  },
  {
    id: "1004",
    title: "تعمیر درب اتوماتیک پارکینگ",
    category: "تعمیرات",
    unit: 4,
    author: "آقای کریمی",
    date: "امروز",
    status: "در حال انجام",
    urgent: false,
    description: "پیمانکار برای بررسی موتور درب پارکینگ اعزام شده است.",
  },
  {
    id: "1005",
    title: "نظافت کامل شوتینگ زباله",
    category: "نظافت",
    unit: 6,
    author: "مدیریت ساختمان",
    date: "۲ روز دیگر",
    status: "برنامه‌ریزی شده",
    urgent: false,
    description: "نظافت شوتینگ مطابق برنامه هفتگی انجام خواهد شد.",
  },
  {
    id: "1006",
    title: "روشنایی راهرو",
    category: "برق",
    unit: 3,
    author: residents.owner.name,
    date: "دیروز",
    status: "باز",
    urgent: false,
    description: "درخواست تعویض چراغ راهروی طبقه اول ثبت شده است.",
  },
  {
    id: "1007",
    title: "نشتی لوله پارکینگ",
    category: "تأسیسات",
    unit: 5,
    author: residents.tenant.name,
    date: "دیروز",
    status: "در حال بررسی",
    urgent: false,
    description:
      "از صبح در طبقه پارکینگ نشتی آب دیده می‌شود. مدیر درخواست را به مسئول تأسیسات ارجاع داده است.",
  },
  ...Array.from({ length: 5 }, (_, i): DemoTicket => ({
    id: String(1008 + i),
    title: [
      "تعمیر قفل در ورودی",
      "تعویض چراغ آسانسور",
      "نظافت حیاط",
      "بررسی پمپ آب",
      "تعویض کلید راهرو",
    ][i],
    category: "عمومی",
    unit: i + 3,
    author: "ساکن ساختمان",
    date: "هفته گذشته",
    status: "بسته شده",
    urgent: false,
    description: "موضوع بررسی و رفع شد؛ این درخواست بسته شده است.",
  })),
];

export const notices = [
  {
    title: "زمان سرویس دوره‌ای آسانسور",
    text: "روز سه‌شنبه از ساعت ۱۰ تا ۱۲ از راه‌پله استفاده کنید.",
    date: "۳۰ خرداد",
    category: "نگهداری",
  },
  {
    title: "جلسه ماهانه ساختمان",
    text: "جلسه بررسی برنامه‌های ساختمان، پنج‌شنبه ساعت ۱۸ در لابی برگزار می‌شود.",
    date: "۲۹ خرداد",
    category: "جلسه",
  },
];

export const formatNumber = (value: number) => value.toLocaleString("fa-IR");
