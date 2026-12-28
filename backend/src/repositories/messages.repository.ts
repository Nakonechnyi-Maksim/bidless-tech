import { and, eq, lt, desc } from "drizzle-orm";
import { db } from "../db/index";
import {
  messages,
  topicMessages,
  users,
  type Message as DbMessage,
  type NewMessage,
} from "../db/schema";

export interface MessageWithAuthor extends DbMessage {
  author: {
    id: number;
    login: string;
    name: string;
  };
}

interface ListParams {
  limit?: number;
  beforeId?: number;
}

function toMessageWithAuthor(row: {
  message: DbMessage;
  authorId: number;
  authorLogin: string;
  authorName: string;
}): MessageWithAuthor {
  return {
    ...row.message,
    author: {
      id: row.authorId,
      login: row.authorLogin,
      name: row.authorName,
    },
  };
}

export const messageRepo = {
  async findFree(): Promise<MessageWithAuthor[]> {
    const rows = await db
      .select({
        message: messages,
        authorId: users.id,
        authorLogin: users.login,
        authorName: users.name,
      })
      .from(messages)
      .innerJoin(users, eq(messages.authorId, users.id))
      .where(eq(messages.fromTopic, false))
      .orderBy(messages.id);

    return rows.map(toMessageWithAuthor);
  },

  /** Только сообщения, созданные в топиках */
  async findFromTopics(): Promise<MessageWithAuthor[]> {
    const rows = await db
      .select({
        message: messages,
        authorId: users.id,
        authorLogin: users.login,
        authorName: users.name,
      })
      .from(messages)
      .innerJoin(users, eq(messages.authorId, users.id))
      .where(eq(messages.fromTopic, true))
      .orderBy(messages.id);

    return rows.map(toMessageWithAuthor);
  },

  async findAll(): Promise<MessageWithAuthor[]> {
    const rows = await db
      .select({
        message: messages,
        authorId: users.id,
        authorLogin: users.login,
        authorName: users.name,
      })
      .from(messages)
      .innerJoin(users, eq(messages.authorId, users.id))
      .orderBy(messages.id);

    return rows.map(toMessageWithAuthor);
  },

  async findFreePaginated({
    limit = 40,
    beforeId,
  }: ListParams): Promise<MessageWithAuthor[]> {
    const conditions = [eq(messages.fromTopic, false)];
    if (beforeId) conditions.push(lt(messages.id, beforeId));

    const rows = await db
      .select({
        message: messages,
        authorId: users.id,
        authorLogin: users.login,
        authorName: users.name,
      })
      .from(messages)
      .innerJoin(users, eq(messages.authorId, users.id))
      .where(and(...conditions))
      .orderBy(desc(messages.id))
      .limit(limit);

    return rows.map(toMessageWithAuthor).reverse();
  },

  async findByTopicPaginated(
    topicId: number,
    { limit = 40, beforeId }: ListParams,
  ): Promise<MessageWithAuthor[]> {
    const conditions = [eq(topicMessages.topicId, topicId)];
    if (beforeId) conditions.push(lt(messages.id, beforeId));

    const rows = await db
      .select({
        message: messages,
        authorId: users.id,
        authorLogin: users.login,
        authorName: users.name,
      })
      .from(topicMessages)
      .innerJoin(messages, eq(topicMessages.messageId, messages.id))
      .innerJoin(users, eq(messages.authorId, users.id))
      .where(and(...conditions))
      .orderBy(desc(messages.id))
      .limit(limit);

    return rows.map(toMessageWithAuthor).reverse();
  },

  async findById(id: number): Promise<MessageWithAuthor | undefined> {
    const [row] = await db
      .select({
        message: messages,
        authorId: users.id,
        authorLogin: users.login,
        authorName: users.name,
      })
      .from(messages)
      .innerJoin(users, eq(messages.authorId, users.id))
      .where(eq(messages.id, id))
      .limit(1);

    return row ? toMessageWithAuthor(row) : undefined;
  },

  async create(data: NewMessage): Promise<MessageWithAuthor> {
    const [msg] = await db.insert(messages).values(data).returning();
    const withAuthor = await this.findById(msg.id);
    return (
      withAuthor ?? {
        ...msg,
        author: { id: msg.authorId, login: "", name: "" },
      }
    );
  },

  async createForTopic(
    topicId: number,
    data: NewMessage,
  ): Promise<MessageWithAuthor> {
    const msg = await db.transaction(async (tx) => {
      const [m] = await tx
        .insert(messages)
        .values({ ...data, fromTopic: true })
        .returning();
      await tx.insert(topicMessages).values({ topicId, messageId: m.id });
      return m;
    });

    const withAuthor = await this.findById(msg.id);
    return (
      withAuthor ?? {
        ...msg,
        author: { id: msg.authorId, login: "", name: "" },
      }
    );
  },
  async update(id: number, data: Partial<NewMessage>) {
    const [msg] = await db
      .update(messages)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(messages.id, id))
      .returning();
    return msg;
  },

  async remove(id: number): Promise<boolean> {
    const [deleted] = await db
      .delete(messages)
      .where(eq(messages.id, id))
      .returning({ id: messages.id });
    return Boolean(deleted);
  },

  async findTopicIdByMessageId(messageId: number): Promise<number | undefined> {
    const [row] = await db
      .select({ topicId: topicMessages.topicId })
      .from(topicMessages)
      .where(eq(topicMessages.messageId, messageId))
      .limit(1);

    return row?.topicId;
  },
};
