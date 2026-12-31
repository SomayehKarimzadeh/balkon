import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { ApiError } from "@/services/api-error";
import type { AdminProfile } from "../profile/types";
import { adminRoutes } from "../routes";
import { adminEndpoints, requestAdminBackend } from "./backend";
import { readAdminToken } from "./session";

function invalid(): never {
  throw new ApiError("اطلاعات پروفایل ادمین کامل یا معتبر نیست.", 502);
}
function record(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value)) return invalid();
  return value as Record<string, unknown>;
}
function text(value: unknown): string | null {
  if (value == null || value === "") return null;
  if (typeof value !== "string") return invalid();
  return value.trim() || null;
}

export async function fetchAdminProfile(token: string): Promise<AdminProfile> {
  const payload = await requestAdminBackend(adminEndpoints.profile, { token });
  const data = record(payload.data);
  const user = record(data.user);
  const meta = record(data.meta);
  if (typeof meta.isAdmin !== "boolean" || typeof user.isActiveAccount !== "boolean")
    return invalid();
  if (!meta.isAdmin || !user.isActiveAccount)
    throw new ApiError("این حساب اجازه ورود به پنل ادمین را ندارد.", 403);
  const person = data.person == null ? {} : record(data.person);
  if (!Array.isArray(data.systemRoles)) return invalid();
  const firstName = text(person.firstName) ?? text(user.firstName);
  const lastName = text(person.lastName) ?? text(user.lastName);
  return {
    displayName:
      text(person.fullName) ??
      text(user.fullName) ??
      ([firstName, lastName].filter(Boolean).join(" ") || "مدیر سامانه"),
    firstName,
    lastName,
    mobile: text(person.mobile) ?? text(user.mobile),
    email: text(person.email) ?? text(user.email),
    username: text(user.username),
    nationalCode: text(person.nationalCode),
    phone: text(person.phone),
    genderLabel: text(person.genderLabel),
    birthDate: text(person.birthDate),
    description: text(person.description),
    createdAt: text(user.createdAt),
    lastLoginAt: text(user.lastLoginAt),
    roles: data.systemRoles.map((value) => {
      const role = record(value);
      const name = text(role.name);
      if (!name || typeof role.isActive !== "boolean") return invalid();
      return {
        name,
        isActive: role.isActive,
        startsAt: text(role.startsAt),
        endsAt: text(role.endsAt),
      };
    }),
  };
}

export const getAdminProfile = cache(async () => {
  const token = await readAdminToken();
  if (!token) throw new ApiError("برای ورود به پنل ادمین، ابتدا وارد حساب خود شوید.", 401);
  return fetchAdminProfile(token);
});

export async function requireAdminProfile() {
  try {
    return await getAdminProfile();
  } catch (error) {
    if (error instanceof ApiError && (error.status === 401 || error.status === 403))
      redirect(adminRoutes.login);
    throw error;
  }
}
