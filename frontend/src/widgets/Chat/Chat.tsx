import {
  useCallback,
  useRef,
  useEffect,
  useState,
  useMemo,
  type ReactElement,
} from "react";
import Button from "../../shared/Button";
import Input from "../../shared/Input";
import MessageItem from "./MessageItem";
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
  onLoadHistory?: (payload: { beforeId?: number | null }) => Promise<{
    messages: Message[];
    hasMore: boolean;
    beforeId: number | null;
  }>;
  hasMore?: boolean;
  allowActions?: boolean;
  chatKey?: string | number;
  variant?: "chat" | "comments";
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
  onLoadHistory,
  hasMore: hasMoreProp = true,
  allowActions = true,
  chatKey = "free",
  variant = "chat",
}: ChatProps): ReactElement {
  const isComments = variant === "comments";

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

  const [visibleError, setVisibleError] = useState<string | null>(null);

  const [olderMessages, setOlderMessages] = useState<Message[]>([]);
  const [hasMore, setHasMore] = useState(hasMoreProp);
  const [loadingHistory, setLoadingHistory] = useState(false);

  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setOlderMessages([]);
    setHasMore(hasMoreProp);
  }, [chatKey, hasMoreProp]);

  const allMessages = useMemo(() => {
    const ids = new Set(messages.map((m) => m.id));
    const older = olderMessages.filter((m) => !ids.has(m.id));
    return [...older, ...messages].sort((a, b) => a.id - b.id);
  }, [messages, olderMessages]);

  useEffect(() => {
    const el = listRef.current;
    if (!el) return;
    const nearBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 100;
    if (nearBottom) {
      requestAnimationFrame(() => {
        el.scrollTop = el.scrollHeight;
      });
    }
  }, [messages.length]);

  const didInitialScroll = useRef(false);
  useEffect(() => {
    if (didInitialScroll.current) return;
    if (allMessages.length === 0) return;
    const el = listRef.current;
    if (el) {
      el.scrollTop = el.scrollHeight;
      didInitialScroll.current = true;
    }
  }, [allMessages.length]);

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

  useEffect(() => {
    if (!error) return;
    setVisibleError(error);
    const t = setTimeout(() => setVisibleError(null), 5000);
    return () => clearTimeout(t);
  }, [error]);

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

  const openMenuFromButton = useCallback((e: React.MouseEvent, m: Message) => {
    e.stopPropagation();
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    let x = rect.left;
    let y = rect.bottom + 4;
    if (x + MENU_WIDTH + 8 > window.innerWidth)
      x = window.innerWidth - MENU_WIDTH - 8;
    if (y + MENU_HEIGHT + 8 > window.innerHeight)
      y = rect.top - MENU_HEIGHT - 4;
    setCtxMenu({ x, y, message: m });
  }, []);

  const loadMore = useCallback(async () => {
    if (!onLoadHistory || loadingHistory || !hasMore) return;
    const oldest = allMessages[0];
    if (!oldest) return;

    const el = listRef.current;
    const prevScrollHeight = el?.scrollHeight ?? 0;
    const prevScrollTop = el?.scrollTop ?? 0;

    setLoadingHistory(true);
    try {
      const res = await onLoadHistory({ beforeId: oldest.id });
      if (res.messages.length > 0) {
        setOlderMessages((prev) => {
          const ids = new Set(prev.map((m) => m.id));
          const fresh = res.messages.filter((m) => !ids.has(m.id));
          return [...fresh, ...prev];
        });
      }
      setHasMore(res.hasMore);

      requestAnimationFrame(() => {
        if (el) {
          const newScrollHeight = el.scrollHeight;
          el.scrollTop = prevScrollTop + (newScrollHeight - prevScrollHeight);
        }
      });
    } finally {
      setLoadingHistory(false);
    }
  }, [onLoadHistory, loadingHistory, hasMore, allMessages]);

  const handleScroll = () => {
    const el = listRef.current;
    if (!el || !hasMore || loadingHistory) return;
    if (el.scrollTop < 50) loadMore();
  };

  const messagesList = useMemo(
    () =>
      allMessages.map((m) => {
        const mine = currentLogin === m.authorLogin;
        const isEditing = editingId === m.id;
        const canManage = allowActions && mine;
        return (
          <MessageItem
            key={m.id}
            message={m}
            mine={mine}
            isEditing={isEditing}
            canManage={canManage}
            onMenu={openMenuFromButton}
            compact={isComments}
          />
        );
      }),
    [
      allMessages,
      currentLogin,
      editingId,
      allowActions,
      openMenuFromButton,
      isComments,
    ],
  );

  return (
    <div
      className={`${styles.chatContainer} ${isComments ? styles.commentsContainer : ""}`}
    >
      <div className={styles.header}>
        <h1 className={styles.title}>{title}</h1>
        {!isComments && typeof online === "number" && (
          <p className={styles.onlineWrapper}>Онлайн: {online}</p>
        )}
      </div>

      <div
        className={`${styles.messages} ${isComments ? styles.commentsMessages : ""}`}
        ref={listRef}
        onScroll={handleScroll}
      >
        {hasMore && onLoadHistory && (
          <div className={styles.loadMore} onClick={loadMore}>
            {loadingHistory ? "Загрузка…" : ""}
          </div>
        )}

        {loading && <div className={styles.info}>Загрузка…</div>}

        {!loading && !error && allMessages.length === 0 && (
          <div className={styles.info}>
            {isComments ? "Пока комментариев нет" : "Пока сообщений нет"}
          </div>
        )}

        {messagesList}

        {visibleError && <div className={styles.error}>{visibleError}</div>}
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
          placeholder={
            editingId !== null
              ? "Редактирование…"
              : isComments
                ? "Комментарий…"
                : "Сообщение…"
          }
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
                : isComments
                  ? "Комментировать"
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
