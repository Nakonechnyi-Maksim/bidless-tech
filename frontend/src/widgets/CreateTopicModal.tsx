import { useEffect, useState, type ReactElement } from "react";
import Button from "../shared/Button";
import Input from "../shared/Input";
import type { TopicTag } from "../interfaces/topics.int";
import styles from "./CreateTopicModal.module.css";
import MarkdownEditor from "./MarkdownEditor";

const TAGS: TopicTag[] = ["Кокинг", "Игрульки", "Другое", "ИТ"];

interface CreateTopicModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: {
    theme: string;
    content: string;
    tag: TopicTag;
  }) => Promise<boolean>;
}

export default function CreateTopicModal({
  open,
  onClose,
  onSubmit,
}: CreateTopicModalProps): ReactElement | null {
  const [theme, setTheme] = useState("");
  const [content, setContent] = useState("");
  const [tag, setTag] = useState<TopicTag>("Другое");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setTheme("");
      setContent("");
      setTag("Другое");
      setError(null);
      setLoading(false);
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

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
      setError("Не удалось создать топик");
    }
  };

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        <div className={styles.header}>
          <h2 className={styles.title}>Создать топик</h2>
          <div className={styles.close} onClick={onClose}>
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
            onClick={loading ? undefined : onClose}
            disabled={loading}
          />
          <Button
            label={loading ? "Создание…" : "Создать"}
            onClick={loading ? undefined : handleSubmit}
            disabled={loading || !theme.trim()}
          />
        </div>
      </div>
    </div>
  );
}
