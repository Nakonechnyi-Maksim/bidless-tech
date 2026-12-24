import { relations } from "drizzle-orm";
import { topics, messages, topicMessages, users } from "./schema";

export const topicsRelations = relations(topics, ({ many }) => ({
  topicMessages: many(topicMessages),
}));

export const topicMessagesRelations = relations(topicMessages, ({ one }) => ({
  topic: one(topics, {
    fields: [topicMessages.topicId],
    references: [topics.id],
  }),
  message: one(messages, {
    fields: [topicMessages.messageId],
    references: [messages.id],
  }),
}));

export const messagesRelations = relations(messages, ({ one }) => ({
  author: one(users, {
    fields: [messages.authorLogin],
    references: [users.id],
  }),
  topicMessage: one(topicMessages, {
    fields: [messages.id],
    references: [topicMessages.messageId],
  }),
}));

export const usersRelations = relations(users, ({ many }) => ({
  messages: many(messages),
}));
