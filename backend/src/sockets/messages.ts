import type { Server, Socket } from "socket.io";
import { messageRepo } from "../repositories/messages.repository";
import { topicRepo } from "../repositories/topics.repository";
import { messageValidations } from "../validations/messages.validation";
import { createRateLimiter } from "../utils/rateLimit";
import { FREE_ROOM, topicRoom, getMessageRoom } from "./rooms";
import {
  canManageMessage,
  acknowledgeError,
  type Ack,
  type AuthenticatedUser,
} from "./helpers";
import type { Message } from "../db/schema";

const PAGE_SIZE = 40;

const messageLimiter = createRateLimiter({
  windowMs: 30_000,
  max: 5,
});

setInterval(() => messageLimiter.cleanup(), 60_000).unref?.();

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

interface HistoryPayload {
  topicId?: number | null;
  beforeId?: number | null;
  limit?: number;
}

interface HistoryResponse {
  messages: Message[];
  hasMore: boolean;
  beforeId: number | null;
}

export function registerMessages(io: Server, socket: Socket) {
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

        const validationError = messageValidations({
          content: payload.content,
        });
        if (validationError) throw new Error(validationError.message);

        const content = payload.content.trim();
        const topicId = payload.topicId ?? null;
        let message: Message;

        const data = {
          content,
          authorId: user.userId,
          replyToId: payload.replyToId ?? null,
          attachments: payload.attachments ?? null,
        };

        if (topicId !== null) {
          if (!Number.isInteger(topicId) || topicId <= 0) {
            throw new Error("Некорректный topicId");
          }

          const topic = await topicRepo.findById(topicId);
          if (!topic) throw new Error("Топик не найден");

          message = await messageRepo.createForTopic(topicId, {
            ...data,
            fromTopic: true,
          });
        } else {
          message = await messageRepo.create({ ...data, fromTopic: false });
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

  socket.on(
    "message:update",
    async (payload: UpdateMessagePayload, ack: Ack<Message>) => {
      try {
        const user = socket.data.user as AuthenticatedUser;

        if (
          !payload ||
          !Number.isInteger(payload.id) ||
          typeof payload.content !== "string"
        ) {
          throw new Error("Некорректные данные сообщения");
        }

        const validationError = messageValidations({
          content: payload.content,
        });
        if (validationError) throw new Error(validationError.message);

        const message = await messageRepo.findById(payload.id);
        if (!message) throw new Error("Сообщение не найдено");
        if (!canManageMessage(user, message)) {
          throw new Error("Недостаточно прав");
        }

        const topicId = message.fromTopic
          ? await messageRepo.findTopicIdByMessageId(message.id)
          : undefined;

        const updated = await messageRepo.update(message.id, {
          content: payload.content.trim(),
        });
        if (!updated) throw new Error("Не удалось обновить сообщение");

        const room = getMessageRoom(message, topicId);
        io.to(room).emit("message:updated", updated);

        ack({ ok: true, data: updated });
      } catch (error) {
        acknowledgeError(ack, error);
      }
    },
  );

  socket.on(
    "message:delete",
    async (payload: DeleteMessagePayload, ack: Ack<{ id: number }>) => {
      try {
        const user = socket.data.user as AuthenticatedUser;

        if (!payload || !Number.isInteger(payload.id)) {
          throw new Error("Некорректный id");
        }

        const message = await messageRepo.findById(payload.id);
        if (!message) throw new Error("Сообщение не найдено");
        if (!canManageMessage(user, message)) {
          throw new Error("Недостаточно прав");
        }

        const topicId = message.fromTopic
          ? await messageRepo.findTopicIdByMessageId(message.id)
          : undefined;

        const removed = await messageRepo.remove(message.id);
        if (!removed) throw new Error("Не удалось удалить сообщение");

        const room = getMessageRoom(message, topicId);
        io.to(room).emit("message:deleted", { id: message.id });

        ack({ ok: true, data: { id: message.id } });
      } catch (error) {
        acknowledgeError(ack, error);
      }
    },
  );
  socket.on(
    "messages:history",
    async (payload: HistoryPayload, ack: Ack<HistoryResponse>) => {
      try {
        const topicId = payload?.topicId ?? null;
        const beforeId = payload?.beforeId ?? undefined;
        const limit = Math.min(Math.max(payload?.limit ?? PAGE_SIZE, 1), 200);

        let messages: Message[];

        if (topicId !== null) {
          if (!Number.isInteger(topicId) || topicId <= 0) {
            throw new Error("Некорректный topicId");
          }

          const topic = await topicRepo.findById(topicId);
          if (!topic) throw new Error("Топик не найден");

          messages = await messageRepo.findByTopicPaginated(topicId, {
            limit: limit + 1,
            beforeId,
          });
        } else {
          messages = await messageRepo.findFreePaginated({
            limit: limit + 1,
            beforeId,
          });
        }

        const hasMore = messages.length > limit;
        const page = hasMore ? messages.slice(-limit) : messages;

        // для следующей подгрузки — id самого старого сообщения
        const nextBeforeId = page.length > 0 ? page[0].id : null;

        ack({
          ok: true,
          data: {
            messages: page,
            hasMore,
            beforeId: nextBeforeId,
          },
        });
      } catch (error) {
        acknowledgeError(ack, error);
      }
    },
  );
}
