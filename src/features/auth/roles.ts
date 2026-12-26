import { routes } from "@/config/routes";

export const roleOptions = [
  {
    id: "resident",
    title: "مالک/مستأجر",
    description: "برای پیگیری امور واحد و اطلاعیه‌های ساختمان",
  },
  {
    id: "manager",
    title: "مدیر ساختمان",
    description: "برای سامان‌دهی امور ساختمان و ارتباط با ساکنان",
  },
] as const;

export type UserRole = (typeof roleOptions)[number]["id"];

export const demoRolePaths: Record<UserRole, string> = {
  resident: routes.dashboard("resident"),
  manager: routes.dashboard("manager"),
};
