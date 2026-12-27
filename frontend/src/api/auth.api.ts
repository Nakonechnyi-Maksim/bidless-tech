import { api } from "./client";
import type { User } from "../interfaces/user.int";

export interface LoginPayload {
  login: string;
  password: string;
}

export interface AuthResponse {
  user: User;
}

export interface CreateUserPayload {
  name: string;
  login: string;
  email: string;
  password: string;
  role?: User["role"];
  achievements?: string | null;
}

export const authApi = {
  create: (payload: CreateUserPayload) =>
    api.post<User>("/auth", payload).then((r) => r.data),

  login: (payload: LoginPayload) =>
    api.post<AuthResponse>("/auth/login", payload).then((r) => r.data),

  logout: () => api.post("/auth/logout").then((r) => r.data),

  me: () => api.get<AuthResponse>("/auth/me").then((r) => r.data),
};
