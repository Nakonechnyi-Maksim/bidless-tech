import { topicRepo } from "../repositories/topics.repository";
import type { NewTopic } from "../db/schema";

export const topicService = {
  list: () => topicRepo.findAll(),

  getById: (id: number) => topicRepo.findById(id),

  getByIdWithMessages: (id: number) => topicRepo.findByIdWithMessages(id),

  create: (data: NewTopic) => topicRepo.create(data),

  update: (id: number, data: Partial<NewTopic>) => topicRepo.update(id, data),

  remove: (id: number) => topicRepo.remove(id),

  /** Только массив сообщений топика (для GET /topics/:id/messages) */
  async listMessages(id: number) {
    const topic = await topicRepo.findByIdWithMessages(id);
    if (!topic) return null;
    return topic.topicMessages.map((tm) => tm.message);
  },

  addMessage: (topicId: number, messageId: number) =>
    topicRepo.addMessage(topicId, messageId),

  removeMessage: (topicId: number, messageId: number) =>
    topicRepo.removeMessage(topicId, messageId),
};
