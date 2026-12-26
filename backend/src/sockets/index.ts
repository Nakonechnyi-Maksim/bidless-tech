import type { Server, Socket } from "socket.io";
import type { TokenPayload } from "../utils/jwt";
import { verifyToken } from "../utils/jwt";
import { userRepo } from "../repositories/users.repository";
import { topicRepo } from "../repositories/topics.repository";
import { messageRepo } from "../repositories/messages.repository";
import type { Message } from "../db/schema";
import { createRateLimiter } from "./rateLimit";

const messageLimiter = createRateLimiter({
  windowMs: 30_000, // 30 секунд
  max: 5, // не больше 5 сообщений за 30 секунд
});

setInterval(() => messageLimiter.cleanup(), 60_000).unref?.();

const onlineUsers = new Map<number, Set<string>>();

function broadcastOnline(io: Server) {
  io.emit("online:count", {
    users: onlineUsers.size,
    sockets: io.engine.clientsCount,
  });
}

interface AuthenticatedUser {
  userId: number;
  login: string;
  role: string;
}

interface SendMessagePayload {
  content: string;
  topicId?: number | null;
  replyToId?: number | null;
  attachments?: string | null;
  clientMessageId?: string;
}

interface UpdateMessagePayload {
  id: number;
  content: string;
}

interface DeleteMessagePayload {
  id: number;
}

interface AckResponse<T = unknown> {
  ok: boolean;
  data?: T;
  error?: string;
}

type Ack<T = unknown> = (response: AckResponse<T>) => void;

const FREE_ROOM = "chat:free";
const topicRoom = (id: number) => `topic:${id}`;

function parseCookies(cookieHeader?: string): Record<string, string> {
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

function isValidTokenPayload(payload: TokenPayload): payload is TokenPayload {
  return (
    Number.isInteger(payload.userId) &&
    payload.userId > 0 &&
    typeof payload.role === "string"
  );
}

function getMessageRoom(message: Message, topicId?: number) {
  if (!message.fromTopic) return FREE_ROOM;

  if (!topicId) {
    throw new Error("Не удалось определить комнату сообщения");
  }

  return topicRoom(topicId);
}

function canManageMessage(user: AuthenticatedUser, message: Message): boolean {
  if (user.role === "admin" || user.role === "moderator") {
    return true;
  }

  return user.login === message.authorLogin;
}

function acknowledgeError<T>(ack: Ack<T> | undefined, error: unknown) {
  const message = error instanceof Error ? error.message : "Внутренняя ошибка";

  ack?.({
    ok: false,
    error: message,
  });
}

export function initSockets(io: Server) {
  io.use(async (socket, next) => {
    try {
      const tokenName = process.env.JWT_NAME;

      if (!tokenName) {
        return next(new Error("JWT_NAME не задан"));
      }

      const cookies = parseCookies(socket.handshake.headers.cookie);

      const token = cookies[tokenName];

      if (!token) {
        return next(new Error("Требуется авторизация"));
      }

      const payload = verifyToken(token);

      if (!isValidTokenPayload(payload)) {
        return next(new Error("Некорректный токен"));
      }

      const user = await userRepo.findById(payload.userId);

      if (!user) {
        return next(new Error("Пользователь не найден"));
      }

      socket.data.user = {
        userId: user.id,
        login: user.login,
        role: user.role,
      } satisfies AuthenticatedUser;

      next();
    } catch {
      next(new Error("Неверный или просроченный токен"));
    }
  });

  io.on("connection", (socket: Socket) => {
    const user = socket.data.user as AuthenticatedUser;

    // добавляем пользователя в online
    if (!onlineUsers.has(user.userId)) {
      onlineUsers.set(user.userId, new Set());
    }
    onlineUsers.get(user.userId)!.add(socket.id);

    broadcastOnline(io);

    // console.log(`Socket connected: ${user.login}`);

    // Общий чат
    socket.on("chat:join", () => {
      socket.join(FREE_ROOM);
    });

    socket.on("chat:leave", () => {
      socket.leave(FREE_ROOM);
    });

    // Вход в комнату топика
    socket.on("topic:join", async (topicId: number, ack?: Ack) => {
      try {
        if (!Number.isInteger(topicId) || topicId <= 0) {
          throw new Error("Некорректный topicId");
        }

        const topic = await topicRepo.findById(topicId);

        if (!topic) {
          throw new Error("Топик не найден");
        }

        await socket.join(topicRoom(topicId));
        ack?.({ ok: true });
      } catch (error) {
        if (ack) acknowledgeError(ack, error);
      }
    });

    socket.on("topic:leave", (topicId: number) => {
      if (Number.isInteger(topicId)) {
        socket.leave(topicRoom(topicId));
      }
    });

    // Создание сообщения
    socket.on(
      "message:send",
      async (payload: SendMessagePayload, ack: Ack<Message>) => {
        try {
          const user = socket.data.user as AuthenticatedUser;

          if (!messageLimiter.check(`msg:${user.userId}`)) {
            const retry = messageLimiter.retryAfter(`msg:${user.userId}`);
            throw new Error(
              `Слишком много сообщений. Попробуйте через ${Math.ceil(retry / 1000)} сек.`,
            );
          }

          if (!payload || typeof payload.content !== "string") {
            throw new Error("Некорректное сообщение");
          }

          const content = payload.content.trim();

          if (!content) {
            throw new Error("Сообщение не может быть пустым");
          }

          const topicId = payload.topicId ?? null;

          let message: Message;

          const data = {
            content,
            authorLogin: user.login,
            replyToId: payload.replyToId ?? null,
            attachments: payload.attachments ?? null,
          };

          if (topicId !== null) {
            if (!Number.isInteger(topicId) || topicId <= 0) {
              throw new Error("Некорректный topicId");
            }

            const topic = await topicRepo.findById(topicId);

            if (!topic) {
              throw new Error("Топик не найден");
            }

            message = await messageRepo.createForTopic(topicId, {
              ...data,
              fromTopic: true,
            });
          } else {
            message = await messageRepo.create({
              ...data,
              fromTopic: false,
            });
          }

          const room = topicId ? topicRoom(topicId) : FREE_ROOM;

          io.to(room).emit("message:new", {
            message,
            clientMessageId: payload.clientMessageId,
          });

          ack({ ok: true, data: message });
        } catch (error) {
          acknowledgeError(ack, error);
        }
      },
    );

    // Редактирование сообщения
    socket.on(
      "message:update",
      async (payload: UpdateMessagePayload, ack: Ack<Message>) => {
        try {
          if (
            !payload ||
            !Number.isInteger(payload.id) ||
            typeof payload.content !== "string" ||
            !payload.content.trim()
          ) {
            throw new Error("Некорректные данные сообщения");
          }

          const message = await messageRepo.findById(payload.id);

          if (!message) {
            throw new Error("Сообщение не найдено");
          }

          if (!canManageMessage(user, message)) {
            throw new Error("Недостаточно прав");
          }

          const topicId = message.fromTopic
            ? await messageRepo.findTopicIdByMessageId(message.id)
            : undefined;

          const updated = await messageRepo.update(message.id, {
            content: payload.content.trim(),
          });

          if (!updated) {
            throw new Error("Не удалось обновить сообщение");
          }

          const room = getMessageRoom(message, topicId);

          io.to(room).emit("message:updated", updated);

          ack({ ok: true, data: updated });
        } catch (error) {
          acknowledgeError(ack, error);
        }
      },
    );

    // Удаление сообщения
    socket.on(
      "message:delete",
      async (payload: DeleteMessagePayload, ack: Ack<{ id: number }>) => {
        try {
          if (!payload || !Number.isInteger(payload.id)) {
            throw new Error("Некорректный id");
          }

          const message = await messageRepo.findById(payload.id);

          if (!message) {
            throw new Error("Сообщение не найдено");
          }

          if (!canManageMessage(user, message)) {
            throw new Error("Недостаточно прав");
          }

          const topicId = message.fromTopic
            ? await messageRepo.findTopicIdByMessageId(message.id)
            : undefined;

          const removed = await messageRepo.remove(message.id);

          if (!removed) {
            throw new Error("Не удалось удалить сообщение");
          }

          const room = getMessageRoom(message, topicId);

          io.to(room).emit("message:deleted", {
            id: message.id,
          });

          ack({
            ok: true,
            data: { id: message.id },
          });
        } catch (error) {
          acknowledgeError(ack, error);
        }
      },
    );

    socket.on("disconnect", () => {
      const set = onlineUsers.get(user.userId);
      set?.delete(socket.id);

      if (set && set.size === 0) {
        onlineUsers.delete(user.userId);
      }

      broadcastOnline(io);

      // console.log(`Socket disconnected: ${user.login}`);
    });
  });
}
