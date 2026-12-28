import { relations } from "drizzle-orm";
import { topics, messages, topicMessages, users } from "./schema";

export const messagesRelations = relations(messages, ({ one }) => ({
  author: one(users, {
    fields: [messages.authorId],
    references: [users.id],
  }),
  topicMessage: one(topicMessages, {
    fields: [messages.id],
    references: [topicMessages.messageId],
  }),
}));

export const topicsRelations = relations(topics, ({ one, many }) => ({
  author: one(users, {
    fields: [topics.authorId],
    references: [users.id],
  }),
  topicMessages: many(topicMessages),
}));

export const usersRelations = relations(users, ({ many }) => ({
  messages: many(messages),
  topics: many(topics),
}));
