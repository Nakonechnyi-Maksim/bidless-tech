import type { TokenPayload } from "../utils/jwt";
import type { Message } from "../db/schema";

export interface AuthenticatedUser {
  userId: number;
  login: string;
  role: string;
}

export interface AckResponse<T = unknown> {
  ok: boolean;
  data?: T;
  error?: string;
}

export type Ack<T = unknown> = (response: AckResponse<T>) => void;

export function parseCookies(cookieHeader?: string): Record<string, string> {
  const cookies: Record<string, string> = {};
  if (!cookieHeader) return cookies;

  for (const part of cookieHeader.split(";")) {
    const separator = part.indexOf("=");
    if (separator === -1) continue;

    const name = part.slice(0, separator).trim();
    const value = part.slice(separator + 1).trim();

    try {
      cookies[name] = decodeURIComponent(value);
    } catch {
      cookies[name] = value;
    }
  }

  return cookies;
}

export function isValidTokenPayload(
  payload: TokenPayload,
): payload is TokenPayload {
  return (
    Number.isInteger(payload.userId) &&
    payload.userId > 0 &&
    typeof payload.role === "string"
  );
}

export function canManageMessage(
  user: AuthenticatedUser,
  message: Message,
): boolean {
  if (user.role === "admin" || user.role === "moderator") return true;
  return user.login === message.authorLogin;
}

export function acknowledgeError<T>(ack: Ack<T> | undefined, error: unknown) {
  const message = error instanceof Error ? error.message : "Внутренняя ошибка";
  ack?.({ ok: false, error: message });
}
