import type { Request, Response, NextFunction } from "express";
import { userService } from "../services/users.service";
import { signToken, type TokenPayload } from "../utils/jwt";
import { NewUsers } from "../db/schema";
import { authValidations } from "../validations/auth.validation";
import { consts } from "../consts/consts";

interface AuthRequest extends Request {
  user?: TokenPayload;
}

const tokenName = process.env.JWT_NAME ?? "";

export const authController = {
  async create(req: Request, res: Response, next: NextFunction) {
    try {
      const body = req.body as Partial<NewUsers>;

      if (!body.name || !body.login || !body.password) {
        return res
          .status(400)
          .json({ message: "name, login и password обязательны" });
      }

      const validationError = authValidations(body);
      if (validationError) {
        return res.status(400).json({ message: validationError.message });
      }

      const existingLogin = await userService.getByLogin(body.login);
      if (existingLogin) {
        return res.status(409).json({ message: "Логин уже занят" });
      }

      const existingEmail = await userService.getByEmail(body.email ?? "");
      if (existingEmail) {
        return res.status(409).json({ message: "Email уже занят" });
      }

      const user = await userService.create(body as NewUsers);
      const { password: _pw, ...safeUser } = user;
      res.status(201).json(safeUser);
    } catch (e) {
      next(e);
    }
  },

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
        maxAge: consts.MAX_AGE_TOKEN,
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
