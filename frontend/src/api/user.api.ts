import { api } from "./client";
import type { User } from "../interfaces/user.int";

export interface CreateUserPayload {
  name: string;
  login: string;
  email: string;
  password: string;
  role?: User["role"];
  achievements?: string | null;
}

export const usersApi = {
  list: () => api.get<User[]>("/users").then((r) => r.data),

  getById: (id: number) => api.get<User>(`/users/${id}`).then((r) => r.data),

  create: (payload: CreateUserPayload) =>
    api.post<User>("/users", payload).then((r) => r.data),

  update: (id: number, payload: Partial<CreateUserPayload>) =>
    api.patch<User>(`/users/${id}`, payload).then((r) => r.data),

  remove: (id: number) => api.delete<void>(`/users/${id}`).then((r) => r.data),
};
