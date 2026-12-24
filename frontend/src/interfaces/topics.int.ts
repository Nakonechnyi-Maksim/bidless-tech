export type TopicTag = "Кокинг" | "Игрульки" | "Другое" | "ИТ";

export interface Topic {
  id: number;
  theme: string;
  authorLogin: string;
  content: string;
  tag: TopicTag;
  createdAt: string;
  updatedAt: string;
}

export interface CreateTopicPayload {
  theme: string;
  authorLogin: string;
  content: string;
  tag: TopicTag;
}

export interface CreateMessagePayload {
  content: string;
  authorLogin: string;
}
