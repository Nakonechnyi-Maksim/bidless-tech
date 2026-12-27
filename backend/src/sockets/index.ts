import type { Server, Socket } from "socket.io";
import { registerAuth } from "./auth";
import { registerOnline } from "./online";
import { registerChat } from "./chat";
import { registerTopics } from "./topics";
import { registerMessages } from "./messages";

export function initSockets(io: Server) {
  registerAuth(io);

  io.on("connection", (socket: Socket) => {
    registerOnline(io, socket);
    registerChat(socket);
    registerTopics(socket);
    registerMessages(io, socket);
  });
}
