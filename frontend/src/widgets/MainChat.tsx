import { useEffect, type ReactElement } from "react";
import Chat from "./Chat/Chat";
import { useAuth } from "../stores/user.store";
import { useMessages, useMessageStore } from "../stores/message.store";
import { useOnline } from "../stores/online.store";
import { chatSocket, connectChatSocket } from "../socket/socket";
import type { Message } from "../interfaces/messages.int";

interface OnlineCount {
  users: number;
  sockets: number;
}

export default function MainChat(): ReactElement {
  const { current } = useAuth();

  const { items, loading, error, fetchHistory, create, update, remove } =
    useMessages();

  const { online, setOnline } = useOnline();

  useEffect(() => {
    fetchHistory({ limit: 10 });
  }, [fetchHistory]);

  useEffect(() => {
    let active = true;

    const onNewMessage = (data: { message: Message }) => {
      if (active) {
        useMessageStore.getState().upsert(data.message);
      }
    };

    const onUpdatedMessage = (message: Message) => {
      if (active) {
        useMessageStore.getState().applyUpdate(message);
      }
    };

    const onDeletedMessage = (data: { id: number }) => {
      if (active) {
        useMessageStore.getState().removeLocal(data.id);
      }
    };

    const onOnlineCount = (data: OnlineCount) => {
      if (active) {
        setOnline(data);
      }
    };

    // Подписываемся до подключения, чтобы не пропустить
    // первоначальное событие online:count от сервера.
    chatSocket.on("online:count", onOnlineCount);
    chatSocket.on("message:new", onNewMessage);
    chatSocket.on("message:updated", onUpdatedMessage);
    chatSocket.on("message:deleted", onDeletedMessage);

    connectChatSocket()
      .then((socket) => {
        if (!active) return;

        socket.emit("chat:join");
      })
      .catch((error) => {
        if (active) {
          console.error("Socket connection error:", error);
        }
      });

    return () => {
      active = false;

      chatSocket.off("message:new", onNewMessage);
      chatSocket.off("message:updated", onUpdatedMessage);
      chatSocket.off("message:deleted", onDeletedMessage);
      chatSocket.off("online:count", onOnlineCount);

      if (chatSocket.connected) {
        chatSocket.emit("chat:leave");
      }
    };
  }, [setOnline]);

  const handleSend = async (text: string): Promise<boolean> => {
    if (!current) return false;

    const msg = await create({
      content: text,
      authorLogin: current.login,
    });

    return Boolean(msg);
  };

  const handleUpdate = async (
    id: number,
    content: string,
  ): Promise<boolean> => {
    const updated = await update(id, { content });
    return Boolean(updated);
  };

  const handleRemove = async (id: number): Promise<boolean> => {
    return remove(id);
  };

  const handleLoadHistory = async ({
    beforeId,
  }: {
    beforeId?: number | null;
  }) => {
    return fetchHistory({
      beforeId: beforeId ?? null,
      limit: 40,
    });
  };

  return (
    <Chat
      title="Курилка"
      chatKey="free"
      online={online}
      messages={items}
      loading={loading}
      error={error}
      currentId={current?.id}
      onSend={handleSend}
      onUpdate={handleUpdate}
      onRemove={handleRemove}
      onLoadHistory={handleLoadHistory}
      hasMore
    />
  );
}
