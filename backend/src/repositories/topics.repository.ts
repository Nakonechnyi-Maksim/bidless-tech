import { eq, desc, ilike } from "drizzle-orm";
import { db } from "../db/index";
import {
  Topic,
  topics,
  users,
  type Topic as DbTopic,
  type NewTopic,
} from "../db/schema";

export interface TopicWithAuthor extends DbTopic {
  author: {
    id: number;
    login: string;
    name: string;
  };
}

function toTopicWithAuthor(row: {
  topic: DbTopic;
  authorId: number;
  authorLogin: string;
  authorName: string;
}): TopicWithAuthor {
  return {
    ...row.topic,
    author: {
      id: row.authorId,
      login: row.authorLogin,
      name: row.authorName,
    },
  };
}

export const topicRepo = {
  async findAll(): Promise<TopicWithAuthor[]> {
    const rows = await db
      .select({
        topic: topics,
        authorId: users.id,
        authorLogin: users.login,
        authorName: users.name,
      })
      .from(topics)
      .innerJoin(users, eq(topics.authorId, users.id))
      .orderBy(desc(topics.id));

    return rows.map(toTopicWithAuthor);
  },

  async findByTheme(theme: string): Promise<Topic | undefined> {
    const [topic] = await db
      .select()
      .from(topics)
      .where(ilike(topics.theme, theme))
      .limit(1);
    return topic;
  },

  async findById(id: number): Promise<TopicWithAuthor | undefined> {
    const [row] = await db
      .select({
        topic: topics,
        authorId: users.id,
        authorLogin: users.login,
        authorName: users.name,
      })
      .from(topics)
      .innerJoin(users, eq(topics.authorId, users.id))
      .where(eq(topics.id, id))
      .limit(1);

    return row ? toTopicWithAuthor(row) : undefined;
  },

  /** Топик + его сообщения (с автором топика) */
  async findByIdWithMessages(id: number) {
    return db.query.topics.findFirst({
      where: eq(topics.id, id),
      with: {
        author: true,
        topicMessages: {
          with: { message: { with: { author: true } } },
        },
      },
    });
  },

  async create(data: NewTopic): Promise<TopicWithAuthor> {
    const [topic] = await db.insert(topics).values(data).returning();
    const withAuthor = await this.findById(topic.id);
    return (
      withAuthor ?? {
        ...topic,
        author: { id: topic.authorId, login: "", name: "" },
      }
    );
  },

  async update(
    id: number,
    data: Partial<NewTopic>,
  ): Promise<TopicWithAuthor | undefined> {
    const [topic] = await db
      .update(topics)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(topics.id, id))
      .returning();

    if (!topic) return undefined;
    return this.findById(topic.id);
  },

  async remove(id: number): Promise<boolean> {
    const [deleted] = await db
      .delete(topics)
      .where(eq(topics.id, id))
      .returning({ id: topics.id });
    return Boolean(deleted);
  },
};
