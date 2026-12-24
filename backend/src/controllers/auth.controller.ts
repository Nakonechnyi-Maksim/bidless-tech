import type { Request, Response, NextFunction } from "express";
import { userService } from "../services/users.service";
import { signToken, type TokenPayload } from "../utils/jwt";

interface AuthRequest extends Request {
  user?: TokenPayload;
}

const tokenName = process.env.JWT_NAME ?? "";

export const authController = {
  async login(req: Request, res: Response, next: NextFunction) {
    try {
      const { login, password } = req.body as {
        login?: string;
        password?: string;
      };

      if (!login || !password) {
        return res
          .status(400)
          .json({ message: "login и password обязательны" });
      }

      const user = await userService.verifyCredentials(login, password);
      if (!user) {
        return res.status(401).json({ message: "Неверный логин или пароль" });
      }

      const token = signToken({ userId: user.id, role: user.role });
      const { password: _pw, ...safeUser } = user;

      res.cookie(tokenName, token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 7 * 24 * 60 * 60 * 1000,
        path: "/",
      });

      res.json({ user: safeUser });
    } catch (e) {
      next(e);
    }
  },

  async logout(_req: Request, res: Response) {
    res.clearCookie(tokenName, { path: "/" });
    res.json({ ok: true });
  },

  async me(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return res.status(401).json({ message: "Требуется авторизация" });
      }

      const user = await userService.getById(req.user.userId);
      if (!user) {
        return res.status(401).json({ message: "Пользователь не найден" });
      }

      const { password: _pw, ...safeUser } = user;
      res.json({ user: safeUser });
    } catch (e) {
      next(e);
    }
  },
};
