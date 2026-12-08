export type UserRole = "student" | "teacher" | "admin";

export type AuthenticatedUser = {
  id: string;
  name: string;
  email: string;
  role: UserRole;
};
