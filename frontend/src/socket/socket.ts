import { io, type Socket } from "socket.io-client";
import { type Message } from "../interfaces/messages.int";

const API_URL = import.meta.env.VITE_API_URL ?? "/api";

const SOCKET_URL = API_URL.replace(/\/api\/?$/, "");

export interface HistoryResponse {
  messages: Message[];
  hasMore: boolean;
  beforeId: number | null;
}

export async function requestHistory(payload: {
  topicId?: number | null;
  beforeId?: number | null;
  limit?: number;
}): Promise<HistoryResponse> {
  return emitWithAck<HistoryResponse>("messages:history", payload);
}

export const chatSocket: Socket = io(SOCKET_URL, {
  autoConnect: false,
  withCredentials: true,
  transports: ["websocket", "polling"],
});

export function connectChatSocket(): Promise<Socket> {
  if (chatSocket.connected) {
    return Promise.resolve(chatSocket);
  }

  return new Promise((resolve, reject) => {
    const onConnect = () => {
      cleanup();
      resolve(chatSocket);
    };

    const onError = (error: Error) => {
      cleanup();
      reject(error);
    };

    const cleanup = () => {
      chatSocket.off("connect", onConnect);
      chatSocket.off("connect_error", onError);
    };

    chatSocket.once("connect", onConnect);
    chatSocket.once("connect_error", onError);

    chatSocket.connect();
  });
}

interface SocketAck<T> {
  ok: boolean;
  data?: T;
  error?: string;
}

export async function emitWithAck<T>(
  event: string,
  payload: unknown,
): Promise<T> {
  const socket = await connectChatSocket();

  return new Promise((resolve, reject) => {
    socket
      .timeout(10_000)
      .emit(
        event,
        payload,
        (timeoutError: Error | null, response: SocketAck<T>) => {
          if (timeoutError) {
            reject(new Error("Сервер не ответил вовремя"));
            return;
          }

          if (!response?.ok) {
            reject(new Error(response?.error ?? "Ошибка Socket.IO"));
            return;
          }

          resolve(response.data as T);
        },
      );
  });
}
