import { and, eq, desc } from "drizzle-orm";
import { db } from "../db/index";
import { topics, topicMessages, type Topic, type NewTopic } from "../db/schema";

export const topicRepo = {
  async findAll(): Promise<Topic[]> {
    return db.select().from(topics).orderBy(desc(topics.id));
  },

  async findById(id: number): Promise<Topic | undefined> {
    const [topic] = await db
      .select()
      .from(topics)
      .where(eq(topics.id, id))
      .limit(1);
    return topic;
  },

  /** Топик + его сообщения */
  async findByIdWithMessages(id: number) {
    return db.query.topics.findFirst({
      where: eq(topics.id, id),
      with: {
        topicMessages: {
          with: { message: true },
        },
      },
    });
  },

  async create(data: NewTopic): Promise<Topic> {
    const [topic] = await db.insert(topics).values(data).returning();
    return topic;
  },

  async update(
    id: number,
    data: Partial<NewTopic>,
  ): Promise<Topic | undefined> {
    const [topic] = await db
      .update(topics)
      .set(data)
      .where(eq(topics.id, id))
      .returning();
    return topic;
  },

  async remove(id: number): Promise<boolean> {
    const [deleted] = await db
      .delete(topics)
      .where(eq(topics.id, id))
      .returning({ id: topics.id });
    return Boolean(deleted);
  },

  /** Привязать сообщение к топику (одно сообщение — один топик) */
  async addMessage(topicId: number, messageId: number) {
    const [row] = await db
      .insert(topicMessages)
      .values({ topicId, messageId })
      .returning();
    return row;
  },

  /** Отвязать сообщение */
  async removeMessage(topicId: number, messageId: number): Promise<boolean> {
    const [deleted] = await db
      .delete(topicMessages)
      .where(
        and(
          eq(topicMessages.topicId, topicId),
          eq(topicMessages.messageId, messageId),
        ),
      )
      .returning();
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
