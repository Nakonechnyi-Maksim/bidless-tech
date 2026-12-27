import type { Request, Response, NextFunction } from "express";
import { moderationService } from "./moderation.service.js";

export const moderationController = {
  async analyze(req: Request, res: Response, next: NextFunction) {
    try {
      const { theme, content, tag } = req.body ?? {};

      if (
        typeof theme !== "string" ||
        typeof content !== "string" ||
        (tag !== undefined && typeof tag !== "string")
      ) {
        res.status(400).json({ message: "Invalid moderation input" });
        return;
      }

      if (!theme.trim() || theme.length > 300) {
        res.status(400).json({ message: "Invalid theme" });
        return;
      }

      if (content.length > 10000) {
        res.status(400).json({ message: "Content is too long" });
        return;
      }

      const result = await moderationService.analyze({
        theme: theme.trim(),
        content,
        tag,
      });

      res.json(result);
    } catch (error) {
      next(error);
    }
  },

  async health(_req: Request, res: Response, next: NextFunction) {
    try {
      const result = await moderationService.health();

      res.status(result.available ? 200 : 503).json(result);
    } catch (error) {
      next(error);
    }
  },
};
