import { useEffect, useState, type ReactElement } from "react";
import Button from "../shared/Button";
import Input from "../shared/Input";
import type { TopicTag } from "../interfaces/topics.int";
import styles from "./TopicModal.module.css";
import MarkdownEditor from "./MarkdownEditor";

const TAGS: TopicTag[] = ["Кокинг", "Игрульки", "Другое", "ИТ"];

interface TopicModalProps {
  open: boolean;
  mode?: "create" | "edit";
  initial?: {
    theme: string;
    content: string;
    tag: TopicTag;
  };
  onClose: () => void;
  onSubmit: (data: {
    theme: string;
    content: string;
    tag: TopicTag;
  }) => Promise<boolean>;
}

export default function TopicModal({
  open,
  mode = "create",
  initial,
  onClose,
  onSubmit,
}: TopicModalProps): ReactElement | null {
  const [theme, setTheme] = useState("");
  const [content, setContent] = useState("");
  const [tag, setTag] = useState<TopicTag>("Другое");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isEdit = mode === "edit";

  useEffect(() => {
    if (!open) return;

    if (isEdit && initial) {
      setTheme(initial.theme);
      setContent(initial.content ?? "");
      setTag(initial.tag ?? "Другое");
    } else {
      setTheme("");
      setContent("");
      setTag("Другое");
    }

    setError(null);
    setLoading(false);
  }, [open, isEdit, initial]);

  const hasChanges = () => {
    if (isEdit && initial) {
      return (
        theme.trim() !== initial.theme.trim() ||
        content.trim() !== (initial.content ?? "").trim() ||
        tag !== (initial.tag ?? "Другое")
      );
    }
    return theme.trim() !== "" || content.trim() !== "" || tag !== "Другое";
  };

  // Закрытие только по явному действию (кнопка/крестик), без клика вне модалки и Escape
  const handleClose = () => {
    if (loading) return;
    onClose();
  };

  // Клик по оверлею — игнорируем, если есть несохранённые изменения
  const handleOverlayClick = () => {
    if (loading) return;
    if (hasChanges()) return;
    onClose();
  };

  // Escape — игнорируем, если есть несохранённые изменения
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (loading) return;
      if (hasChanges()) return;
      onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, loading, theme, content, tag, initial, isEdit]);

  if (!open) return null;

  const handleSubmit = async () => {
    const t = theme.trim();
    if (!t) {
      setError("Введите название топика");
      return;
    }

    setLoading(true);
    setError(null);
    const ok = await onSubmit({ theme: t, content: content.trim(), tag });
    setLoading(false);

    if (ok) {
      onClose();
    } else {
      setError(
        isEdit ? "Не удалось сохранить топик" : "Не удалось создать топик",
      );
    }
  };

  return (
    <div className={styles.overlay} onClick={handleOverlayClick}>
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        <div className={styles.header}>
          <h2 className={styles.title}>
            {isEdit ? "Редактировать топик" : "Создать топик"}
          </h2>
          <div className={styles.close} onClick={handleClose}>
            ×
          </div>
        </div>

        <div className={styles.body}>
          <Input
            placeholder="Название топика"
            value={theme}
            onChange={(e) => setTheme(e.target.value)}
            disabled={loading}
          />

          <div className={styles.tagsRow}>
            {TAGS.map((tg) => (
              <div
                key={tg}
                className={`${styles.tag} ${tag === tg ? styles.tagActive : ""}`}
                onClick={() => !loading && setTag(tg)}
              >
                {tg}
              </div>
            ))}
          </div>

          <MarkdownEditor
            value={content}
            onChange={setContent}
            placeholder="Описание"
          />
          {error && <div className={styles.error}>{error}</div>}
        </div>

        <div className={styles.footer}>
          <Button
            variant="secondary"
            label="Отмена"
            onClick={loading ? undefined : handleClose}
            disabled={loading}
          />
          <Button
            label={
              loading
                ? isEdit
                  ? "Сохранение…"
                  : "Создание…"
                : isEdit
                  ? "Сохранить"
                  : "Создать"
            }
            onClick={loading ? undefined : handleSubmit}
            disabled={loading || !theme.trim()}
          />
        </div>
      </div>
    </div>
  );
}
