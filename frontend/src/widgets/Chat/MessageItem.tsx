import { memo, type ReactElement } from "react";
import MessageText from "../MessageText/MessageText";
import type { Message } from "../../interfaces/messages.int";
import styles from "./Chat.module.css";

interface MessageItemProps {
  message: Message;
  mine: boolean;
  isEditing: boolean;
  canManage: boolean;
  compact?: boolean;
  onMenu: (e: React.MouseEvent, m: Message) => void;
}

function MessageItem({
  message: m,
  mine,
  isEditing,
  canManage,
  compact = false,
  onMenu,
}: MessageItemProps): ReactElement {
  const authorName = mine
    ? "Вы"
    : (m.author?.login ?? m.author?.name ?? `#${m.authorId}`);

  const isEdited = Boolean(m.updatedAt);

  return (
    <div
      className={`${styles.message} ${
        compact
          ? `${styles.commentMessage} ${mine ? styles.ownComment : ""}`
          : mine
            ? styles.mine
            : styles.other
      } ${isEditing ? styles.editing : ""}`}
    >
      {canManage && (
        <div
          className={styles.msgMenuButton}
          onClick={(e) => onMenu(e, m)}
          title="Действия"
        >
          ⋯
        </div>
      )}

      <div className={styles.messageMeta}>
        <span className={styles.author}>{authorName}</span>

        <span className={styles.time}>
          {new Date(m.createdAt).toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          })}{" "}
          {new Date(m.createdAt).toLocaleDateString("ru-RU", {
            day: "2-digit",
            month: "2-digit",
            year: "2-digit",
          })}
          {isEdited && (
            <span className={styles.edited} title="Сообщение изменено">
              {" "}
              (изменено)
            </span>
          )}
        </span>
      </div>

      <div className={styles.messageText}>
        <MessageText text={m.content} />
      </div>
    </div>
  );
}

export default memo(MessageItem);
