import { useEffect, useRef, useState, type ReactElement } from "react";
import Button from "../shared/Button";
import Input from "../shared/Input";
import { useAuth } from "../stores/user.store";
import { useMessages, useMessageStore } from "../stores/message.store";
import { usePresence } from "../stores/presence.store";
import styles from "./MainChat.module.css";
import MessageText from "./MessageText/MessageText";
import { chatSocket, connectChatSocket } from "../socket/socket";
import type { Message } from "../interfaces/messages.int";

export default function MainChat(): ReactElement {
  const { current } = useAuth();
  const { items, loading, error, fetchAll, create } = useMessages();
  const { online, setOnline } = usePresence();

  const [content, setContent] = useState("");
  const [sending, setSending] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetchAll({ fromTopic: false });
  }, [fetchAll]);

  useEffect(() => {
    let active = true;

    const onNewMessage = (data: { message: Message }) => {
      if (active) useMessageStore.getState().upsert(data.message);
    };

    const onUpdatedMessage = (message: Message) => {
      if (active) useMessageStore.getState().applyUpdate(message);
    };

    const onDeletedMessage = (data: { id: number }) => {
      if (active) useMessageStore.getState().removeLocal(data.id);
    };

    const onOnlineCount = (count: number) => {
      if (active) setOnline({ users: count });
    };

    connectChatSocket()
      .then((socket) => {
        if (!active) return;

        socket.on("message:new", onNewMessage);
        socket.on("message:updated", onUpdatedMessage);
        socket.on("message:deleted", onDeletedMessage);
        socket.on("online:count", onOnlineCount);

        socket.emit("chat:join");
      })
      .catch((error) => {
        if (active) console.error("Socket connection error:", error);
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

  useEffect(() => {
    const el = listRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [items.length]);

  const handleSend = async () => {
    const text = content.trim();
    if (!text || !current) return;

    setSending(true);
    const msg = await create({ content: text, authorLogin: current.login });
    setSending(false);

    if (msg) setContent("");
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") handleSend();
  };

  return (
    <div className={styles.mainMainChatContainer}>
      <div className={styles.header}>
        <h1 className={styles.title}>Курилка</h1>
        <p className={styles.onlineWrapper}>В курилке: {online}</p>
      </div>

      <div className={styles.messages} ref={listRef}>
        {loading && <div className={styles.info}>Загрузка…</div>}

        {!loading && !error && items.length === 0 && (
          <div className={styles.info}>Пока сообщений нет</div>
        )}

        {items.map((m) => {
          const mine = current?.login === m.authorLogin;
          return (
            <div
              key={m.id}
              className={`${styles.message} ${mine ? styles.mine : styles.other}`}
            >
              <div className={styles.messageMeta}>
                <span className={styles.author}>
                  {mine ? "Вы" : m.authorLogin}
                </span>
                <span className={styles.time}>
                  {new Date(m.createdAt).toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </span>
              </div>
              <div className={styles.messageText}>
                <MessageText text={m.content} />
              </div>
            </div>
          );
        })}
        {error && <div className={styles.error}>{error}</div>}
      </div>

      <div className={styles.composer}>
        <Input
          placeholder="Сообщение…"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          onKeyDown={handleKeyDown}
          withEmoji
        />
        <Button
          variant="primary"
          label={sending ? "…" : "Отправить"}
          onClick={sending ? undefined : handleSend}
          disabled={sending || !content.trim()}
        />
      </div>
    </div>
  );
}
