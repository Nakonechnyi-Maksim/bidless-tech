import { useEffect, useRef, useState, type ReactElement } from "react";
import Button from "../shared/Button";
import Input from "../shared/Input";
import { useAuth } from "../stores/user.store";
import { useTopicStore, useTopicMessages } from "../stores/topic.store";
import styles from "./TopicPage.module.css";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import MessageText from "../widgets/MessageText/MessageText";

interface TopicPageProps {
  topicId: number;
  onBack: () => void;
}

export default function TopicPage({
  topicId,
  onBack,
}: TopicPageProps): ReactElement {
  const { current } = useAuth();

  const topic = useTopicStore((s) => s.items.find((t) => t.id === topicId));
  const fetchTopic = useTopicStore((s) => s.fetchById);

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
    if (!topic) fetchTopic(topicId);
  }, [topic, topicId, fetchTopic]);

  useEffect(() => {
    fetchMessages(topicId);
  }, [topicId, fetchMessages]);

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
      <div className={styles.header}>
        <div className={styles.back} onClick={onBack}>
          ← Назад
        </div>
        <h1 className={styles.title}>{topic?.theme ?? "Топик"}</h1>
        {topic && (
          <div className={styles.meta}>
            {topic.authorLogin} ·{" "}
            {new Date(topic.createdAt).toLocaleDateString()}
          </div>
        )}
      </div>

      {topic?.content && (
        <div className={styles.topicContent}>
          <Markdown remarkPlugins={[remarkGfm]}>{topic.content}</Markdown>
        </div>
      )}

      <div className={styles.messages} ref={listRef}>
        {messagesLoading && <div className={styles.info}>Загрузка…</div>}
        {messagesError && <div className={styles.error}>{messagesError}</div>}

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
  );
}
