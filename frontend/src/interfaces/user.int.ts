export type UserRole = "user" | "admin" | "moderator";

export interface User {
  id: number;
  role: UserRole;
  name: string;
  login: string;
  email: string;
  achievements: string | null;
}
