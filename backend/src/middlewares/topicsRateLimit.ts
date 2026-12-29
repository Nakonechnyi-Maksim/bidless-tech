import type { Request, Response, NextFunction } from "express";
import { createRateLimiter } from "../utils/rateLimit";
import { consts } from "../consts/consts";

const createLimiter = createRateLimiter({
  windowMs: consts.POST_LIMIT_CREATE_TOPIC,
  max: consts.MAX_LIMIT_CREATE_TOPIC,
});

const editLimiter = createRateLimiter({
  windowMs: consts.POST_LIMIT_CREATE_TOPIC,
  max: consts.MAX_LIMIT_CREATE_TOPIC,
});

function getKey(req: Request): string {
  return req.user?.userId ? `user:${req.user.userId}` : `ip:${req.ip}`;
}

function rateLimit(limiter: ReturnType<typeof createRateLimiter>) {
  return (req: Request, res: Response, next: NextFunction) => {
    const key = getKey(req);

    if (!limiter.check(key)) {
      const retryAfter = Math.ceil(limiter.retryAfter(key) / 1000);

      res.setHeader("Retry-After", retryAfter);

      return res.status(429).json({
        message: "Слишком много запросов. Попробуйте позже.",
        retryAfter,
      });
    }

    next();
  };
}

export const topicCreateRateLimit = rateLimit(createLimiter);
export const topicEditRateLimit = rateLimit(editLimiter);
