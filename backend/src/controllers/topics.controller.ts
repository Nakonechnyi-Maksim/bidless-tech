import type { Request, Response, NextFunction } from "express";
import { topicService } from "../services/topics.service";
import type { NewTopic } from "../db/schema";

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
      if (!body.theme || !body.authorLogin) {
        return res
          .status(400)
          .json({ message: "theme и authorLogin обязательны" });
      }

      const topic = await topicService.create(body as NewTopic);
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

      const topic = await topicService.update(
        id,
        req.body as Partial<NewTopic>,
      );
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

  /** POST /api/topics/:id/messages — привязать сообщение к топику */
  async addMessage(req: Request, res: Response, next: NextFunction) {
    try {
      const id = Number(req.params.id);
      if (Number.isNaN(id)) {
        return res.status(400).json({ message: "Некорректный id" });
      }

      const messageId = Number(req.body?.messageId);
      if (Number.isNaN(messageId)) {
        return res.status(400).json({ message: "messageId обязателен" });
      }

      const topic = await topicService.getById(id);
      if (!topic) {
        return res.status(404).json({ message: "Топик не найден" });
      }

      const link = await topicService.addMessage(id, messageId);
      res.status(201).json(link);
    } catch (e) {
      next(e);
    }
  },

  /** DELETE /api/topics/:id/messages/:messageId — отвязать сообщение */
  async removeMessage(req: Request, res: Response, next: NextFunction) {
    try {
      const id = Number(req.params.id);
      const messageId = Number(req.params.messageId);
      if (Number.isNaN(id) || Number.isNaN(messageId)) {
        return res.status(400).json({ message: "Некорректные параметры" });
      }

      const ok = await topicService.removeMessage(id, messageId);
      if (!ok) {
        return res.status(404).json({ message: "Связь не найдена" });
      }
      res.status(204).end();
    } catch (e) {
      next(e);
    }
  },
};
