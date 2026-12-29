import type { Request, Response, NextFunction } from "express";
import { createRateLimiter } from "../utils/rateLimit";
import { consts } from "../consts/consts";

const createUserLimiter = createRateLimiter({
  windowMs: consts.POST_LIMIT_CREATE_TOPIC,
  max: consts.MAX_LIMIT_CREATE_TOPIC,
});

const createIpLimiter = createRateLimiter({
  windowMs: consts.POST_LIMIT_CREATE_TOPIC,
  max: consts.MAX_LIMIT_CREATE_TOPIC,
});

const editUserLimiter = createRateLimiter({
  windowMs: consts.POST_LIMIT_EDIT_TOPIC,
  max: consts.MAX_LIMIT_EDIT_TOPIC,
});

const editIpLimiter = createRateLimiter({
  windowMs: consts.POST_LIMIT_EDIT_TOPIC,
  max: consts.MAX_LIMIT_EDIT_TOPIC,
});

function rateLimit(
  userLimiter: ReturnType<typeof createRateLimiter>,
  ipLimiter: ReturnType<typeof createRateLimiter>,
) {
  return (req: Request, res: Response, next: NextFunction) => {
    const userKey = `user:${req.user!.userId}`;
    const ipKey = `ip:${req.ip}`;

    const userRetry = userLimiter.retryAfter(userKey);
    const ipRetry = ipLimiter.retryAfter(ipKey);

    if (userRetry > 0 || ipRetry > 0) {
      const retryAfter = Math.ceil(Math.max(userRetry, ipRetry) / 1000);

      res.setHeader("Retry-After", retryAfter);

      return res.status(429).json({
        message: "Слишком много запросов. Попробуйте позже.",
        retryAfter,
      });
    }

    userLimiter.check(userKey);
    ipLimiter.check(ipKey);

    next();
  };
}

export const topicCreateRateLimit = rateLimit(
  createUserLimiter,
  createIpLimiter,
);

export const topicEditRateLimit = rateLimit(editUserLimiter, editIpLimiter);
