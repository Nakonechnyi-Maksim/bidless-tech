import type { Request, Response, NextFunction } from "express";
import { userService } from "../services/users.service";
import type { NewUsers } from "../db/schema";

export const userController = {
  async list(_req: Request, res: Response, next: NextFunction) {
    try {
      const users = await userService.list();
      res.json(users);
    } catch (e) {
      next(e);
    }
  },

  async getById(req: Request, res: Response, next: NextFunction) {
    try {
      const id = Number(req.params.id);
      if (Number.isNaN(id)) {
        return res.status(400).json({ message: "Некорректный id" });
      }

      const user = await userService.getById(id);
      if (!user) {
        return res.status(404).json({ message: "Пользователь не найден" });
      }
      res.json(user);
    } catch (e) {
      next(e);
    }
  },

  async create(req: Request, res: Response, next: NextFunction) {
    try {
      const body = req.body as NewUsers;

      if (!body.name || !body.login || !body.password) {
        return res
          .status(400)
          .json({ message: "name, login и password обязательны" });
      }

      const existing = await userService.getByLogin(body.login);
      if (existing) {
        return res.status(409).json({ message: "Логин уже занят" });
      }

      const user = await userService.create(body);
      const { password: _pw, ...safeUser } = user;
      res.status(201).json(safeUser);
    } catch (e) {
      next(e);
    }
  },

  async update(req: Request, res: Response, next: NextFunction) {
    try {
      const id = Number(req.params.id);
      if (Number.isNaN(id)) {
        return res.status(400).json({ message: "Некорректный id" });
      }

      const user = await userService.update(id, req.body as Partial<NewUsers>);
      if (!user) {
        return res.status(404).json({ message: "Пользователь не найден" });
      }
      res.json(user);
    } catch (e) {
      next(e);
    }
  },

  async remove(req: Request, res: Response, next: NextFunction) {
    try {
      const id = Number(req.params.id);
      if (Number.isNaN(id)) {
        return res.status(400).json({ message: "Некорректный id" });
      }

      const ok = await userService.remove(id);
      if (!ok) {
        return res.status(404).json({ message: "Пользователь не найден" });
      }
      res.status(204).end();
    } catch (e) {
      next(e);
    }
  },
};
