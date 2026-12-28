import type { Request, Response, NextFunction } from "express";
import { topicService } from "../services/topics.service";
import type { NewTopic } from "../db/schema";
import { topicValidations } from "../validations/topics.validation";
import { normalizeText } from "../utils/text";

export const topicController = {
  async list(_req: Request, res: Response, next: NextFunction) {
    try {
      const topics = await topicService.list();
      res.json(topics);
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

      const topic = await topicService.getById(id);
      if (!topic) {
        return res.status(404).json({ message: "Топик не найден" });
      }
      res.json(topic);
    } catch (e) {
      next(e);
    }
  },

  async create(req: Request, res: Response, next: NextFunction) {
    try {
      const body = req.body as Partial<NewTopic>;

      const validationError = topicValidations(body, "create");
      if (validationError) {
        return res.status(400).json({ message: validationError.message });
      }

      const theme = normalizeText(body.theme!);

      const existing = await topicService.findByTheme(theme);
      if (existing) {
        return res
          .status(409)
          .json({ message: "Тема с таким именем уже существует" });
      }

      const topic = await topicService.create({
        ...body,
        theme,
        content: body.content !== undefined ? normalizeText(body.content) : "",
        authorId: req.user?.userId ?? body.authorId!,
      } as NewTopic);

      res.status(201).json(topic);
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

      if (!req.user) {
        return res.status(401).json({ message: "Требуется авторизация" });
      }

      const body = req.body as Partial<NewTopic>;

      const validationError = topicValidations(body, "edit");
      if (validationError) {
        return res.status(400).json({ message: validationError.message });
      }

      const existingTopic = await topicService.getById(id);
      if (!existingTopic) {
        return res.status(404).json({ message: "Топик не найден" });
      }

      const canManage =
        req.user.role === "admin" ||
        req.user.role === "moderator" ||
        req.user.userId === existingTopic.authorId;

      if (!canManage) {
        return res.status(403).json({ message: "Недостаточно прав" });
      }

      // Если меняется theme — проверить, что новая тема не занята другим топиком
      if (body.theme !== undefined) {
        const theme = normalizeText(body.theme);

        const existingByTheme = await topicService.findByTheme(theme);
        if (existingByTheme && existingByTheme.id !== id) {
          return res
            .status(409)
            .json({ message: "Тема с таким именем уже существует" });
        }
      }

      const topic = await topicService.update(id, {
        ...body,
        theme: body.theme !== undefined ? normalizeText(body.theme) : undefined,
        content:
          body.content !== undefined ? normalizeText(body.content) : undefined,
      });
      if (!topic) {
        return res.status(404).json({ message: "Топик не найден" });
      }
      res.json(topic);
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

      if (!req.user) {
        return res.status(401).json({ message: "Требуется авторизация" });
      }

      const existing = await topicService.getById(id);
      if (!existing) {
        return res.status(404).json({ message: "Топик не найден" });
      }

      const canManage =
        req.user.role === "admin" ||
        req.user.role === "moderator" ||
        req.user.userId === existing.authorId;

      if (!canManage) {
        return res.status(403).json({ message: "Недостаточно прав" });
      }

      const ok = await topicService.remove(id);
      if (!ok) {
        return res.status(404).json({ message: "Топик не найден" });
      }
      res.status(204).end();
    } catch (e) {
      next(e);
    }
  },

  /** GET /api/topics/:id/messages — список сообщений топика */
  async listMessages(req: Request, res: Response, next: NextFunction) {
    try {
      const id = Number(req.params.id);
      if (Number.isNaN(id)) {
        return res.status(400).json({ message: "Некорректный id" });
      }

      const messages = await topicService.listMessages(id);
      if (messages === null) {
        return res.status(404).json({ message: "Топик не найден" });
      }
      res.json(messages);
    } catch (e) {
      next(e);
    }
  },
};
