import type { Request, Response, NextFunction } from "express";
import { verifyToken, type TokenPayload } from "../utils/jwt";

declare global {
  namespace Express {
    interface Request {
      user?: TokenPayload;
    }
  }
}

export function authMiddleware(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  const tokenName = process.env.JWT_NAME ?? "";
  const token = req.cookies?.[tokenName];

  if (!token) {
    return res.status(401).json({ message: "Требуется авторизация" });
  }

  try {
    req.user = verifyToken(token);
    next();
  } catch {
    return res.status(401).json({ message: "Неверный или просроченный токен" });
  }
}

export function requireRole(...roles: string[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user)
      return res.status(401).json({ message: "Требуется авторизация" });
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ message: "Недостаточно прав" });
    }
    next();
  };
}
