import { api } from "./client";
import type { Message } from "../interfaces/messages.int";
import type {
  Topic,
  CreateTopicPayload,
  CreateMessagePayload,
} from "../interfaces/topics.int";

export const topicsApi = {
  list: () => api.get<Topic[]>("/topics").then((r) => r.data),

  getById: (id: number) => api.get<Topic>(`/topics/${id}`).then((r) => r.data),

  create: (payload: CreateTopicPayload) =>
    api.post<Topic>("/topics", payload).then((r) => r.data),

  update: (id: number, payload: Partial<CreateTopicPayload>) =>
    api.patch<Topic>(`/topics/${id}`, payload).then((r) => r.data),

  remove: (id: number) => api.delete<void>(`/topics/${id}`).then((r) => r.data),

  listMessages: (id: number) =>
    api.get<Message[]>(`/topics/${id}/messages`).then((r) => r.data),

  createMessage: (id: number, payload: CreateMessagePayload) =>
    api.post<Message>(`/topics/${id}/messages`, payload).then((r) => r.data),
};
