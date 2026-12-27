import type { Server } from "socket.io";
import { verifyToken } from "../utils/jwt";
import { userRepo } from "../repositories/users.repository";
import {
  parseCookies,
  isValidTokenPayload,
  type AuthenticatedUser,
} from "./helpers";

export function registerAuth(io: Server) {
  io.use(async (socket, next) => {
    try {
      const tokenName = process.env.JWT_NAME;
      if (!tokenName) return next(new Error("JWT_NAME не задан"));

      const cookies = parseCookies(socket.handshake.headers.cookie);
      const token = cookies[tokenName];
      if (!token) return next(new Error("Требуется авторизация"));

      const payload = verifyToken(token);
      if (!isValidTokenPayload(payload)) {
        return next(new Error("Некорректный токен"));
      }

      const user = await userRepo.findById(payload.userId);
      if (!user) return next(new Error("Пользователь не найден"));

      socket.data.user = {
        userId: user.id,
        login: user.login,
        role: user.role,
      } satisfies AuthenticatedUser;

      next();
    } catch {
      next(new Error("Неверный или просроченный токен"));
    }
  });
}
