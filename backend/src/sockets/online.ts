import type { Server, Socket } from "socket.io";
import type { AuthenticatedUser } from "./helpers";

const onlineUsers = new Map<number, Set<string>>();

export function broadcastOnline(io: Server) {
  io.emit("online:count", {
    users: onlineUsers.size,
    sockets: io.engine.clientsCount,
  });
}

export function registerOnline(io: Server, socket: Socket) {
  const user = socket.data.user as AuthenticatedUser;

  if (!onlineUsers.has(user.userId)) onlineUsers.set(user.userId, new Set());
  onlineUsers.get(user.userId)!.add(socket.id);

  broadcastOnline(io);

  socket.on("disconnect", () => {
    const set = onlineUsers.get(user.userId);
    set?.delete(socket.id);
    if (set && set.size === 0) onlineUsers.delete(user.userId);
    broadcastOnline(io);
  });
}
