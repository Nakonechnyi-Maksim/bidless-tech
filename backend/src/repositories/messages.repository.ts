import { and, eq, lt, desc } from "drizzle-orm";
import { db } from "../db/index";
import {
  messages,
  topicMessages,
  type Message,
  type NewMessage,
} from "../db/schema";

interface ListParams {
  limit?: number;
  beforeId?: number;
}

export const messageRepo = {
  /** Все сообщения (с флагом fromTopic) */
  async findAll(): Promise<Message[]> {
    return db.select().from(messages).orderBy(messages.id);
  },

  async findFreePaginated({
    limit = 40,
    beforeId,
  }: ListParams): Promise<Message[]> {
    const conditions = [eq(messages.fromTopic, false)];
    if (beforeId) conditions.push(lt(messages.id, beforeId));

    const rows = await db
      .select()
      .from(messages)
      .where(and(...conditions))
      .orderBy(desc(messages.id))
      .limit(limit);

    // возвращаем в порядке возрастания (старые сверху)
    return rows.reverse();
  },

  /** Последние N сообщений топика, курсор beforeId */
  async findByTopicPaginated(
    topicId: number,
    { limit = 40, beforeId }: ListParams,
  ): Promise<Message[]> {
    const conditions = [eq(topicMessages.topicId, topicId)];
    if (beforeId) conditions.push(lt(messages.id, beforeId));

    const rows = await db
      .select({ message: messages })
      .from(topicMessages)
      .innerJoin(messages, eq(topicMessages.messageId, messages.id))
      .where(and(...conditions))
      .orderBy(desc(messages.id))
      .limit(limit);

    return rows.map((r) => r.message).reverse();
  },

  /** Только «свободные» сообщения (созданы не в топике) */
  async findFree(): Promise<Message[]> {
    return db
      .select()
      .from(messages)
      .where(eq(messages.fromTopic, false))
      .orderBy(messages.id);
  },

  /** Только сообщения, созданные в топиках */
  async findFromTopics(): Promise<Message[]> {
    return db
      .select()
      .from(messages)
      .where(eq(messages.fromTopic, true))
      .orderBy(messages.id);
  },

  async findById(id: number): Promise<Message | undefined> {
    const [msg] = await db
      .select()
      .from(messages)
      .where(eq(messages.id, id))
      .limit(1);
    return msg;
  },

  /** Создать «свободное» сообщение (fromTopic = false по умолчанию) */
  async create(data: NewMessage): Promise<Message> {
    const [msg] = await db.insert(messages).values(data).returning();
    return msg;
  },

  async createForTopic(topicId: number, data: NewMessage): Promise<Message> {
    return db.transaction(async (tx) => {
      const [msg] = await tx
        .insert(messages)
        .values({ ...data, fromTopic: true })
        .returning();
      await tx.insert(topicMessages).values({ topicId, messageId: msg.id });
      return msg;
    });
  },

  async update(
    id: number,
    data: Partial<NewMessage>,
  ): Promise<Message | undefined> {
    const [msg] = await db
      .update(messages)
      .set(data)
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
