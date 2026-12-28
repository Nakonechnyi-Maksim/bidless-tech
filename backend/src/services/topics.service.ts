import { topicRepo } from "../repositories/topics.repository";
import type { NewTopic } from "../db/schema";

export const topicService = {
  list: () => topicRepo.findAll(),

  getById: (id: number) => topicRepo.findById(id),

  getByIdWithMessages: (id: number) => topicRepo.findByIdWithMessages(id),

  create: (data: NewTopic) => topicRepo.create(data),

  update: (id: number, data: Partial<NewTopic>) => topicRepo.update(id, data),

  remove: (id: number) => topicRepo.remove(id),
  findByTheme: (theme: string) => topicRepo.findByTheme(theme),

  /** Только массив сообщений топика (для GET /topics/:id/messages) */
  async listMessages(id: number) {
    const topic = await topicRepo.findByIdWithMessages(id);
    if (!topic) return null;
    return topic.topicMessages.map((tm) => tm.message);
  },
};
