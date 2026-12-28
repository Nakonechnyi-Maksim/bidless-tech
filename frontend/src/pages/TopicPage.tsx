import { useEffect, useState, type ReactElement } from "react";
import { useParams, useNavigate } from "react-router-dom";
import Button from "../shared/Button";
import Title from "../shared/Title";
import MessageText from "../widgets/MessageText/MessageText";
import TopicModal from "../widgets/TopicModal";
import Chat from "../widgets/Chat/Chat";
import FallBack from "./FallBack";
import { useAuth } from "../stores/user.store";
import {
  useTopicStore,
  useTopicMessages,
  useTopics,
} from "../stores/topic.store";
import { chatSocket, connectChatSocket } from "../socket/socket";
import type { Message } from "../interfaces/messages.int";
import type { TopicTag } from "../interfaces/topics.int";
import styles from "./TopicPage.module.css";

export default function TopicPage(): ReactElement {
  const { current } = useAuth();
  const { id } = useParams<{ id: string }>();
  const topicId = Number(id);
  const navigate = useNavigate();

  const topic = useTopicStore((s) => s.items.find((t) => t.id === topicId));
  const { fetchById, update, remove, error } = useTopics();

  const {
    messages,
    messagesLoading,
    messagesError,
    fetchHistory,
    createMessage,
    updateMessage,
    removeMessage,
  } = useTopicMessages(topicId);

  const [editOpen, setEditOpen] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    if (!Number.isInteger(topicId) || topicId <= 0) {
      setNotFound(true);
      return;
    }

    if (topic) return;

    let active = true;
    fetchById(topicId).then((t) => {
      if (active && !t) setNotFound(true);
    });
    return () => {
      active = false;
    };
  }, [topic, topicId, fetchById]);

  useEffect(() => {
    if (!Number.isInteger(topicId) || topicId <= 0) return;
    if (notFound) return;
    fetchHistory(topicId, { limit: 40 });
  }, [topicId, fetchHistory, notFound]);

  // Сокет-подписки (только если топик найден)
  useEffect(() => {
    if (notFound) return;
    if (!Number.isInteger(topicId) || topicId <= 0) return;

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
        if (active) console.error("Socket connection error:", error);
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
  }, [topicId, notFound]);

  if (notFound) {
    return <FallBack error="404" />;
  }

  const canManage =
    !!current &&
    !!topic &&
    (current.role === "admin" ||
      current.role === "moderator" ||
      current.id === topic.authorId);

  const handleUpdateMessage = async (
    id: number,
    content: string,
  ): Promise<boolean> => {
    const updated = await updateMessage(topicId, id, content);
    return Boolean(updated);
  };

  const handleRemoveMessage = async (id: number): Promise<boolean> => {
    return removeMessage(topicId, id);
  };

  const handleUpdateTopic = async (data: {
    theme: string;
    content: string;
    tag: TopicTag;
  }): Promise<boolean> => {
    const updated = await update(topicId, {
      theme: data.theme,
      content: data.content,
      tag: data.tag,
    });
    return Boolean(updated);
  };

  const handleDelete = async () => {
    setDeleting(true);
    setDeleteError(null);
    const ok = await remove(topicId);
    setDeleting(false);

    if (ok) {
      navigate("/main");
    } else {
      setDeleteError("Не удалось удалить топик");
    }
  };

  const handleSendMessage = async (text: string): Promise<boolean> => {
    if (!current) return false;
    const msg = await createMessage(topicId, {
      content: text,
      authorId: current.id,
    });
    return Boolean(msg);
  };

  const handleLoadHistory = async ({
    beforeId,
  }: {
    beforeId?: number | null;
  }) => {
    return fetchHistory(topicId, { beforeId: beforeId ?? null, limit: 40 });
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
            {`Автор: ${topic.author?.login}`} ·{" "}
            {new Date(topic.createdAt).toLocaleDateString()}
            {topic.tag && ` · ${topic.tag}`}
          </div>
        )}

        {canManage && (
          <div className={styles.topicActions}>
            <Button label="Редактировать" onClick={() => setEditOpen(true)} />
            <Button
              variant="secondary"
              label="Удалить"
              onClick={() => setConfirmDelete(true)}
            />
          </div>
        )}
      </div>

      {topic?.content && (
        <div className={styles.topicContent}>
          <MessageText text={topic.content} />
        </div>
      )}

      <Chat
        title="Комментарии"
        variant="comments"
        chatKey={topicId}
        messages={messages}
        loading={messagesLoading}
        error={messagesError}
        currentId={current?.id}
        onSend={handleSendMessage}
        onUpdate={handleUpdateMessage}
        onRemove={handleRemoveMessage}
        onLoadHistory={handleLoadHistory}
        hasMore
        allowActions
      />

      <TopicModal
        open={editOpen}
        mode="edit"
        initial={
          topic
            ? {
                theme: topic.theme,
                content: topic.content ?? "",
                tag: topic.tag ?? "Другое",
              }
            : undefined
        }
        onClose={() => setEditOpen(false)}
        onSubmit={handleUpdateTopic}
        error={error}
      />

      {confirmDelete && (
        <div className={styles.overlay} onClick={() => setConfirmDelete(false)}>
          <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
            <div className={styles.modalHeader}>
              <h2 className={styles.modalTitle}>Удалить топик?</h2>
              <div
                className={styles.close}
                onClick={() => setConfirmDelete(false)}
              >
                ×
              </div>
            </div>

            <div className={styles.modalBody}>
              <p className={styles.confirmText}>
                Топик «{topic?.theme}» и все его комментарии будут удалены. Это
                действие нельзя отменить.
              </p>
              {deleteError && <div className={styles.error}>{deleteError}</div>}
            </div>

            <div className={styles.modalFooter}>
              <Button
                variant="secondary"
                label="Отмена"
                onClick={deleting ? undefined : () => setConfirmDelete(false)}
                disabled={deleting}
              />
              <Button
                label={deleting ? "Удаление…" : "Удалить"}
                onClick={deleting ? undefined : handleDelete}
                disabled={deleting}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
