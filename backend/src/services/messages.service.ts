import { messageRepo } from "../repositories/messages.repository";
import type { NewMessage } from "../db/schema";

export const messageService = {
  list: () => messageRepo.findAll(),
  listFree: () => messageRepo.findFree(),
  listFromTopics: () => messageRepo.findFromTopics(),

  listFreePaginated: (params: { limit?: number; beforeId?: number }) =>
    messageRepo.findFreePaginated(params),

  listByTopicPaginated: (
    topicId: number,
    params: { limit?: number; beforeId?: number },
  ) => messageRepo.findByTopicPaginated(topicId, params),

  getById: (id: number) => messageRepo.findById(id),
  create: (data: NewMessage) => messageRepo.create(data),
  createForTopic: (topicId: number, data: NewMessage) =>
    messageRepo.createForTopic(topicId, data),
  update: (id: number, data: Partial<NewMessage>) =>
    messageRepo.update(id, data),
  remove: (id: number) => messageRepo.remove(id),
};
