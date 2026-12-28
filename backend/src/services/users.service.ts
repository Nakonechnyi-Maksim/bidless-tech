import { userRepo } from "../repositories/users.repository";
import { hashPassword, verifyPassword } from "../utils/password";
import type { NewUsers } from "../db/schema";

export const userService = {
  list: () => userRepo.findAll(),

  getById: (id: number) => userRepo.findById(id),

  getByLogin: (login: string) => userRepo.findByLogin(login),

  getByEmail: (email: string) => userRepo.findByEmail(email),

  async create(data: NewUsers) {
    const passwordHash = await hashPassword(data.password);
    return userRepo.create({ ...data, password: passwordHash });
  },

  async update(id: number, data: Partial<NewUsers>) {
    const patch = { ...data };
    if (patch.password) {
      patch.password = await hashPassword(patch.password);
    }
    return userRepo.update(id, patch);
  },

  async verifyCredentials(login: string, password: string) {
    const user = await userRepo.findByLogin(login);
    if (!user) return null;

    const ok = await verifyPassword(password, user.password);
    return ok ? user : null;
  },

  remove: (id: number) => userRepo.remove(id),
};
