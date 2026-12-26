export type UserProfile = {
  id: string;
  firstName: string | null;
  lastName: string | null;
  nationalCode: string | null;
  mobile: string;
  mobile2: string | null;
  roles: string[];
  roles2: string[];
  phone: string | null;
  email: string | null;
  birthDate: string | null;
  gender: number | null;
  description: string | null;
  avatarUrl: string | null;
  status: number | null;
  settingsJson: unknown;
};

export function readUserProfile(value: unknown): UserProfile | null {
  if (!value || typeof value !== "object") return null;
  const data = value as Record<string, unknown>;
  if (typeof data.id !== "string" || !data.id || typeof data.mobile !== "string") return null;

  const stringField = (key: string) => (typeof data[key] === "string" ? data[key] : null);
  const numberField = (key: string) => (typeof data[key] === "number" ? data[key] : null);
  const roleList = (key: string): string[] => {
    const roles = data[key];
    return Array.isArray(roles)
      ? roles.filter((role): role is string => typeof role === "string")
      : [];
  };

  // Only expose the documented profile fields, even if the upstream adds private fields.
  return {
    id: data.id,
    firstName: stringField("firstName"),
    lastName: stringField("lastName"),
    nationalCode: stringField("nationalCode"),
    mobile: data.mobile,
    mobile2: stringField("mobile2"),
    roles: roleList("roles"),
    roles2: roleList("roles2"),
    phone: stringField("phone"),
    email: stringField("email"),
    birthDate: stringField("birthDate"),
    gender: numberField("gender"),
    description: stringField("description"),
    avatarUrl: stringField("avatarUrl"),
    status: numberField("status"),
    settingsJson: data.settingsJson ?? null,
  };
}
