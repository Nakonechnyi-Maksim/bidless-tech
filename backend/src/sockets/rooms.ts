import type { Message } from "../db/schema";

export const FREE_ROOM = "chat:free";
export const topicRoom = (id: number) => `topic:${id}`;

export function getMessageRoom(message: Message, topicId?: number) {
  if (!message.fromTopic) return FREE_ROOM;
  if (!topicId) throw new Error("Не удалось определить комнату сообщения");
  return topicRoom(topicId);
}
