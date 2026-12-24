import { useEffect, useRef, useState, type ReactElement } from "react";
import Button from "../shared/Button";
import Input from "../shared/Input";
import { useAuth } from "../stores/user.store";
import { useMessages } from "../stores/message.store";
import styles from "./MainChat.module.css";
import MessageText from "./MessageText/MessageText";

export default function MainChat(): ReactElement {
  const { current } = useAuth();
  const { items, loading, error, fetchAll, create } = useMessages();

  const [content, setContent] = useState("");
  const [sending, setSending] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetchAll({ fromTopic: false });
  }, [fetchAll]);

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
      <h1 className={styles.title}>Курилка</h1>

      <div className={styles.messages} ref={listRef}>
        {loading && <div className={styles.info}>Загрузка…</div>}
        {error && <div className={styles.error}>{error}</div>}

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
