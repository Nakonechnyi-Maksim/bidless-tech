import type { Request, Response, NextFunction } from "express";
import { messageService } from "../services/messages.service";
import { topicRepo } from "../repositories/topics.repository";
import { messageValidations } from "../validations/messages.validation";
import type { NewMessage } from "../db/schema";

export const messageController = {
  async list(req: Request, res: Response, next: NextFunction) {
    try {
      const fromTopic = req.query.fromTopic;

      let list;
      if (fromTopic === "true") {
        list = await messageService.listFromTopics();
      } else if (fromTopic === "false") {
        list = await messageService.listFree();
      } else {
        list = await messageService.list();
      }

      res.json(list);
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

      const msg = await messageService.getById(id);
      if (!msg) {
        return res.status(404).json({ message: "Сообщение не найдено" });
      }
      res.json(msg);
    } catch (e) {
      next(e);
    }
  },

  async create(req: Request, res: Response, next: NextFunction) {
    try {
      const body = req.body as Partial<NewMessage>;
      if (!body.content || !body.authorLogin) {
        return res
          .status(400)
          .json({ message: "content и authorLogin обязательны" });
      }

      const validationError = messageValidations(body);
      if (validationError) {
        return res.status(400).json({ message: validationError.message });
      }

      const msg = await messageService.create({
        ...body,
        content: body.content.trim(),
      } as NewMessage);
      res.status(201).json(msg);
    } catch (e) {
      next(e);
    }
  },

  async createForTopic(req: Request, res: Response, next: NextFunction) {
    try {
      const topicId = Number(req.params.id);
      if (Number.isNaN(topicId)) {
        return res.status(400).json({ message: "Некорректный topicId" });
      }

      const body = req.body as Partial<NewMessage>;
      if (!body.content || !body.authorLogin) {
        return res
          .status(400)
          .json({ message: "content и authorLogin обязательны" });
      }

      const validationError = messageValidations(body);
      if (validationError) {
        return res.status(400).json({ message: validationError.message });
      }

      const topic = await topicRepo.findById(topicId);
      if (!topic) {
        return res.status(404).json({ message: "Топик не найден" });
      }

      const msg = await messageService.createForTopic(topicId, {
        content: body.content.trim(),
        authorLogin: body.authorLogin,
      });
      res.status(201).json(msg);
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

      const body = req.body as Partial<NewMessage>;

      if (body.content !== undefined) {
        const validationError = messageValidations({ content: body.content });
        if (validationError) {
          return res.status(400).json({ message: validationError.message });
        }
      }

      const msg = await messageService.update(id, {
        ...body,
        content: body.content?.trim(),
      });
      if (!msg) {
        return res.status(404).json({ message: "Сообщение не найдено" });
      }
      res.json(msg);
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

      const ok = await messageService.remove(id);
      if (!ok) {
        return res.status(404).json({ message: "Сообщение не найдено" });
      }
      res.status(204).end();
    } catch (e) {
      next(e);
    }
  },
};
