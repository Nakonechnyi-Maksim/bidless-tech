export type TopicTag = "Кокинг" | "Игрульки" | "Другое" | "ИТ";
import { type MessageAuthor } from "./messages.int";

export interface Topic {
  id: number;
  theme: string;
  authorId: number;
  author?: MessageAuthor;
  content: string;
  tag: TopicTag;
  createdAt: string;
  updatedAt: string;
}

export interface CreateTopicPayload {
  theme: string;
  authorId: number;
  content: string;
  tag: TopicTag;
}

export interface CreateMessagePayload {
  content: string;
  authorId: number;
}
