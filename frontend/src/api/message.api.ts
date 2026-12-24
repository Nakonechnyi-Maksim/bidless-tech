import { api } from "./client";
import type { Message, ListMessagesParams } from "../interfaces/messages.int";

export interface CreateMessagePayload {
  content: string;
  authorLogin: string;
  replyToId?: number | null;
  attachments?: string | null;
}

export const messagesApi = {
  list: (params?: ListMessagesParams) =>
    api.get<Message[]>("/messages", { params }).then((r) => r.data),
  getById: (id: number) =>
    api.get<Message>(`/messages/${id}`).then((r) => r.data),

  create: (payload: CreateMessagePayload) =>
    api.post<Message>("/messages", payload).then((r) => r.data),

  update: (id: number, payload: Partial<CreateMessagePayload>) =>
    api.patch<Message>(`/messages/${id}`, payload).then((r) => r.data),

  remove: (id: number) =>
    api.delete<void>(`/messages/${id}`).then((r) => r.data),
};
