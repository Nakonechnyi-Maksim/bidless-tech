import { useRef, useEffect, useState, type ReactElement } from "react";
import Button from "../../shared/Button";
import Input from "../../shared/Input";
import MessageText from "../MessageText/MessageText";
import type { Message } from "../../interfaces/messages.int";
import styles from "./Chat.module.css";

interface ChatProps {
  title?: string;
  online?: number;
  messages: Message[];
  loading?: boolean;
  error?: string | null;
  currentLogin?: string;
  onSend: (text: string) => Promise<boolean>;
  onUpdate?: (id: number, content: string) => Promise<boolean>;
  onRemove?: (id: number) => Promise<boolean>;
  allowActions?: boolean;
}

const MENU_WIDTH = 180;
const MENU_HEIGHT = 90;

export default function Chat({
  title = "Чат",
  online,
  messages,
  loading,
  error,
  currentLogin,
  onSend,
  onUpdate,
  onRemove,
  allowActions = true,
}: ChatProps): ReactElement {
  const [content, setContent] = useState("");
  const [sending, setSending] = useState(false);

  const [editingId, setEditingId] = useState<number | null>(null);
  const [savingEdit, setSavingEdit] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const [ctxMenu, setCtxMenu] = useState<{
    x: number;
    y: number;
    message: Message;
  } | null>(null);

  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const el = listRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages.length]);

  useEffect(() => {
    if (!ctxMenu) return;
    const onDocClick = () => setCtxMenu(null);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setCtxMenu(null);
    };
    document.addEventListener("mousedown", onDocClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDocClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [ctxMenu]);

  const handleSend = async () => {
    const text = content.trim();
    if (!text) return;

    if (editingId !== null && onUpdate) {
      setSavingEdit(true);
      const ok = await onUpdate(editingId, text);
      setSavingEdit(false);
      if (ok) {
        setEditingId(null);
        setContent("");
      }
      return;
    }

    setSending(true);
    const ok = await onSend(text);
    setSending(false);
    if (ok) setContent("");
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") handleSend();
  };

  const startEdit = (m: Message) => {
    setEditingId(m.id);
    setContent(m.content);
    setCtxMenu(null);
    requestAnimationFrame(() => {
      inputRef.current?.focus();
      const len = m.content.length;
      inputRef.current?.setSelectionRange(len, len);
    });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setContent("");
  };

  const handleDelete = async (id: number) => {
    if (!onRemove) return;
    setDeletingId(id);
    await onRemove(id);
    setDeletingId(null);
    setCtxMenu(null);
  };

  const openMenuFromButton = (e: React.MouseEvent, m: Message) => {
    e.stopPropagation();
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    let x = rect.left;
    let y = rect.bottom + 4;
    if (x + MENU_WIDTH + 8 > window.innerWidth)
      x = window.innerWidth - MENU_WIDTH - 8;
    if (y + MENU_HEIGHT + 8 > window.innerHeight)
      y = rect.top - MENU_HEIGHT - 4;
    setCtxMenu({ x, y, message: m });
  };

  return (
    <div className={styles.chatContainer}>
      <div className={styles.header}>
        <h1 className={styles.title}>{title}</h1>
        {typeof online === "number" && (
          <p className={styles.onlineWrapper}>Онлайн: {online}</p>
        )}
      </div>

      <div className={styles.messages} ref={listRef}>
        {loading && <div className={styles.info}>Загрузка…</div>}

        {!loading && !error && messages.length === 0 && (
          <div className={styles.info}>Пока сообщений нет</div>
        )}

        {messages.map((m) => {
          const mine = currentLogin === m.authorLogin;
          const isEditing = editingId === m.id;
          const canManage = allowActions && mine;

          return (
            <div
              key={m.id}
              className={`${styles.message} ${mine ? styles.mine : styles.other} ${
                isEditing ? styles.editing : ""
              }`}
            >
              {canManage && (
                <div
                  className={styles.msgMenuButton}
                  onClick={(e) => openMenuFromButton(e, m)}
                  title="Действия"
                >
                  ⋯
                </div>
              )}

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

      {editingId !== null && (
        <div className={styles.editBanner}>
          <span>Редактирование сообщения</span>
          <span className={styles.editCancel} onClick={cancelEdit}>
            Отмена
          </span>
        </div>
      )}

      <div className={styles.composer}>
        <Input
          ref={inputRef}
          placeholder={editingId !== null ? "Редактирование…" : "Сообщение…"}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          onKeyDown={handleKeyDown}
          withEmoji
          disabled={sending || savingEdit}
        />
        <Button
          variant="primary"
          label={
            editingId !== null
              ? savingEdit
                ? "…"
                : "Сохранить"
              : sending
                ? "…"
                : "Отправить"
          }
          onClick={sending || savingEdit ? undefined : handleSend}
          disabled={sending || savingEdit || !content.trim()}
        />
      </div>

      {ctxMenu && (
        <div
          className={styles.contextMenu}
          style={{ top: ctxMenu.y, left: ctxMenu.x }}
          onMouseDown={(e) => e.stopPropagation()}
        >
          <div
            className={styles.contextItem}
            onClick={() => startEdit(ctxMenu.message)}
          >
            Редактировать
          </div>
          <div
            className={styles.contextItem}
            onClick={() => {
              if (deletingId !== ctxMenu.message.id) {
                handleDelete(ctxMenu.message.id);
              }
            }}
          >
            {deletingId === ctxMenu.message.id ? "Удаление…" : "Удалить"}
          </div>
        </div>
      )}
    </div>
  );
}
