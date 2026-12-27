import type { Socket } from "socket.io";
import { topicRepo } from "../repositories/topics.repository";
import { topicRoom } from "./rooms";
import { acknowledgeError, type Ack } from "./helpers";

export function registerTopics(socket: Socket) {
  socket.on("topic:join", async (topicId: number, ack?: Ack) => {
    try {
      if (!Number.isInteger(topicId) || topicId <= 0) {
        throw new Error("Некорректный topicId");
      }

      const topic = await topicRepo.findById(topicId);
      if (!topic) throw new Error("Топик не найден");

      await socket.join(topicRoom(topicId));
      ack?.({ ok: true });
    } catch (error) {
      if (ack) acknowledgeError(ack, error);
    }
  });

  socket.on("topic:leave", (topicId: number) => {
    if (Number.isInteger(topicId)) socket.leave(topicRoom(topicId));
  });
}
