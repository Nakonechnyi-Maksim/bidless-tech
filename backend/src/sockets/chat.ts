import type { Socket } from "socket.io";
import { FREE_ROOM } from "./rooms";

export function registerChat(socket: Socket) {
  socket.on("chat:join", () => {
    socket.join(FREE_ROOM);
  });

  socket.on("chat:leave", () => {
    socket.leave(FREE_ROOM);
  });
}
