import "server-only";
import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { ApiError } from "@/services/api-error";
import { validateAdminMobile } from "../auth/validation";

export const adminSessionCookie = "balkon_admin_token";
const challengeCookie = "balkon_admin_challenge";
const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "strict" as const,
  path: "/",
};

function challengeKey() {
  const key = Buffer.from(process.env.ADMIN_SESSION_SECRET?.trim() ?? "", "base64");
  if (key.length !== 32)
    throw new ApiError("تنظیمات ورود ادمین کامل نیست؛ با پشتیبانی تماس بگیرید.", 503);
  return key;
}

export function assertAdminSessionConfig() {
  challengeKey();
}

export async function createAdminChallenge(mobile: string) {
  const value = Buffer.from(
    JSON.stringify({
      mobile,
      expiresAt: Date.now() + 5 * 60 * 1000,
      nonce: randomBytes(16).toString("hex"),
    }),
  ).toString("base64url");
  const signature = createHmac("sha256", challengeKey())
    .update(`admin-otp:${value}`)
    .digest("base64url");
  (await cookies()).set(challengeCookie, `${value}.${signature}`, {
    ...cookieOptions,
    maxAge: 5 * 60,
  });
}

export async function readAdminChallenge(): Promise<{ mobile: string } | null> {
  const cookie = (await cookies()).get(challengeCookie)?.value;
  if (!cookie || cookie.length > 1024) return null;
  try {
    const [value, signature, extra] = cookie.split(".");
    if (!value || !signature || extra) return null;
    const expected = createHmac("sha256", challengeKey())
      .update(`admin-otp:${value}`)
      .digest("base64url");
    if (
      signature.length !== expected.length ||
      !timingSafeEqual(Buffer.from(signature), Buffer.from(expected))
    )
      return null;
    const challenge = JSON.parse(Buffer.from(value, "base64url").toString("utf8"));
    if (
      typeof challenge.mobile !== "string" ||
      validateAdminMobile(challenge.mobile) ||
      typeof challenge.expiresAt !== "number" ||
      challenge.expiresAt <= Date.now()
    )
      return null;
    return { mobile: challenge.mobile };
  } catch {
    return null;
  }
}

export async function clearAdminChallenge() {
  (await cookies()).set(challengeCookie, "", { ...cookieOptions, maxAge: 0 });
}

export async function startAdminSession(token: string) {
  (await cookies()).set(adminSessionCookie, token, { ...cookieOptions, maxAge: 7 * 24 * 60 * 60 });
  await clearAdminChallenge();
}

export async function clearAdminSession() {
  const jar = await cookies();
  jar.set(adminSessionCookie, "", { ...cookieOptions, maxAge: 0 });
  await clearAdminChallenge();
}

export async function readAdminToken() {
  const token = (await cookies()).get(adminSessionCookie)?.value;
  return token && /^[\x21-\x7e]{1,2048}$/.test(token) ? token : null;
}
