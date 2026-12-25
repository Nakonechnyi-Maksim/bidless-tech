import { useEffect, useRef, useState, type ReactElement } from "react";
import Button from "../shared/Button";
import Input from "../shared/Input";
import { useAuth } from "../stores/user.store";
import {
  useTopicStore,
  useTopicMessages,
  useTopics,
} from "../stores/topic.store";
import MessageText from "../widgets/MessageText/MessageText";
import { chatSocket, connectChatSocket } from "../socket/socket";
import type { Message } from "../interfaces/messages.int";
import { useParams, useNavigate } from "react-router-dom";
import Title from "../shared/Title";
import styles from "./TopicPage.module.css";

export default function TopicPage(): ReactElement {
  const { current } = useAuth();
  const { id } = useParams<{ id: string }>();
  const topicId = Number(id);
  const navigate = useNavigate();

  const topic = useTopicStore((s) => s.items.find((t) => t.id === topicId));
  const { fetchById } = useTopics();

  const {
    messages,
    messagesLoading,
    messagesError,
    fetchMessages,
    createMessage,
  } = useTopicMessages(topicId);

  const [content, setContent] = useState("");
  const [sending, setSending] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!topic) fetchById(topicId);
  }, [topic, topicId, fetchById]);

  useEffect(() => {
    fetchMessages(topicId);
  }, [topicId, fetchMessages]);
  useEffect(() => {
    let active = true;

    const onNewMessage = (data: { message: Message }) => {
      if (active) {
        useTopicStore.getState().upsertTopicMessage(topicId, data.message);
      }
    };

    const onUpdatedMessage = (message: Message) => {
      if (active) {
        useTopicStore.getState().updateTopicMessage(topicId, message);
      }
    };

    const onDeletedMessage = (data: { id: number }) => {
      if (active) {
        useTopicStore.getState().removeTopicMessage(topicId, data.id);
      }
    };

    connectChatSocket()
      .then((socket) => {
        if (!active) return;

        socket.on("message:new", onNewMessage);
        socket.on("message:updated", onUpdatedMessage);
        socket.on("message:deleted", onDeletedMessage);

        socket.emit(
          "topic:join",
          topicId,
          (response: { ok: boolean; error?: string }) => {
            if (!response?.ok) {
              console.error("Не удалось войти в топик:", response?.error);
            }
          },
        );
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

      if (chatSocket.connected) {
        chatSocket.emit("topic:leave", topicId);
      }
    };
  }, [topicId]);

  useEffect(() => {
    const el = listRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages.length]);

  const handleSend = async () => {
    const text = content.trim();
    if (!text || !current) return;

    setSending(true);
    const msg = await createMessage(topicId, {
      content: text,
      authorLogin: current.login,
    });
    setSending(false);

    if (msg) setContent("");
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") handleSend();
  };

  return (
    <div className={styles.root}>
      <Title title={topic?.theme ?? ""} />
      <div className={styles.header}>
        <div className={styles.back} onClick={() => navigate("/main")}>
          ← Назад
        </div>
        <h1 className={styles.title}>
          <MessageText text={topic?.theme ?? "Топик"} />
        </h1>
        {topic && (
          <div className={styles.meta}>
            {topic.authorLogin} ·{" "}
            {new Date(topic.createdAt).toLocaleDateString()}
          </div>
        )}
      </div>
      {topic?.content && (
        <div className={styles.topicContent}>
          <MessageText text={topic.content} />
        </div>
      )}
      <div className={styles.commentSectionWrapper}>
        <p>Комментарии</p>
        <div className={styles.messages} ref={listRef}>
          {messagesLoading && <div className={styles.info}>Загрузка…</div>}

          {!messagesLoading && !messagesError && messages.length === 0 && (
            <div className={styles.info}>Пока сообщений нет</div>
          )}

          {messages.map((m) => {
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
          {messagesError && <div className={styles.error}>{messagesError}</div>}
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
            label={sending ? "…" : "Отправить"}
            onClick={sending ? undefined : handleSend}
            disabled={sending || !content.trim()}
          />
        </div>
      </div>
    </div>
  );
}
