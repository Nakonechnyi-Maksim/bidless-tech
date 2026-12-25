import { eq } from "drizzle-orm";
import { db } from "../db/index";
import {
  messages,
  topicMessages,
  type Message,
  type NewMessage,
} from "../db/schema";

export const messageRepo = {
  /** Все сообщения (с флагом fromTopic) */
  async findAll(): Promise<Message[]> {
    return db.select().from(messages).orderBy(messages.id);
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
