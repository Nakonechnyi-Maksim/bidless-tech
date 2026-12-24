import {
  pgTable,
  serial,
  text,
  varchar,
  integer,
  timestamp,
  pgEnum,
  type AnyPgColumn,
  unique,
  boolean,
} from "drizzle-orm/pg-core";

// --- Юзеры ---

export const userRoleEnum = pgEnum("user_role", ["user", "admin", "moderator"]);
export const userAchievements = pgEnum("user_achievements", ["pidaras"]);

/**
 * Права user - только комментить
 * Права admun - могут всё1!1!!111!!!
 * Права moderator - могут делать большие топики и все что может user
 */

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  role: userRoleEnum("role").notNull().default("user"),
  name: varchar("name", { length: 20 }).notNull(),
  login: varchar("login", { length: 25 }).notNull().unique(),
  email: varchar("email", { length: 50 }).notNull().unique(),
  password: text("password").notNull(),
  achievements: userAchievements("achievements"),
});

export type Users = typeof users.$inferSelect;
export type NewUsers = typeof users.$inferInsert;

// --- Топики ---

export const topicsTag = pgEnum("topics_tag", [
  "Кокинг",
  "Игрульки",
  "Другое",
  "ИТ",
]);

export const topics = pgTable("topics", {
  id: serial("id").primaryKey(),
  theme: text("theme").notNull().unique(),
  content: text("content").notNull().default(""),
  tag: topicsTag("tag").notNull(),
  authorLogin: varchar("author_login", { length: 25 })
    .notNull()
    .references(() => users.login, { onDelete: "cascade" }),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
});

export type Topic = typeof topics.$inferSelect;
export type NewTopic = typeof topics.$inferInsert;

// --- Сообщения ---

export const messages = pgTable("messages", {
  id: serial("id").primaryKey(),
  content: text("content").notNull(),
  replyToId: integer("reply_to_id").references((): AnyPgColumn => messages.id),
  authorLogin: varchar("author_login", { length: 25 })
    .notNull()
    .references(() => users.login, { onDelete: "cascade" }),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
  fromTopic: boolean("from_topic").notNull().default(false),
  attachments: text("attachments"),
});

export const topicMessages = pgTable(
  "topic_messages",
  {
    topicId: integer("topic_id")
      .notNull()
      .references(() => topics.id, { onDelete: "cascade" }),
    messageId: integer("message_id")
      .notNull()
      .references(() => messages.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [unique().on(t.messageId)],
);

export type Message = typeof messages.$inferSelect;
export type NewMessage = typeof messages.$inferInsert;
