export type AdminProfile = {
  displayName: string;
  firstName: string | null;
  lastName: string | null;
  mobile: string | null;
  email: string | null;
  username: string | null;
  nationalCode: string | null;
  phone: string | null;
  genderLabel: string | null;
  birthDate: string | null;
  description: string | null;
  createdAt: string | null;
  lastLoginAt: string | null;
  roles: { name: string; isActive: boolean; startsAt: string | null; endsAt: string | null }[];
};
