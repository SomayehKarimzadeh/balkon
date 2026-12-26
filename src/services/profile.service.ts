import { postJson } from "./api";
import { ApiError } from "./api-error";
import { readUserProfile, type UserProfile } from "@/types/profile";

export async function getCurrentProfile(): Promise<UserProfile> {
  const response = await postJson("/api/auth/me", undefined);
  if (
    response &&
    typeof response === "object" &&
    "success" in response &&
    response.success === true &&
    "data" in response
  ) {
    const profile = readUserProfile(response.data);
    if (profile) return profile;
  }
  throw new ApiError("پاسخ پروفایل معتبر نیست.", 502);
}
