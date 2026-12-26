import { useEffect, useState, type ReactElement } from "react";
import Button from "../shared/Button";
import Search from "../shared/Search";
import TopicModal from "./TopicModal";
import { useAuth } from "../stores/user.store";
import { useTopics } from "../stores/topic.store";
import type { TopicTag } from "../interfaces/topics.int";
import styles from "./MainTopic.module.css";
import MessageText from "./MessageText/MessageText";

const TAGS: TopicTag[] = ["Кокинг", "Игрульки", "Другое", "ИТ"];

interface MainTopicProps {
  onOpenTopic: (topicId: number) => void;
}

export default function MainTopic({
  onOpenTopic,
}: MainTopicProps): ReactElement {
  const { current } = useAuth();
  const { items, loading, error, fetchAll, create } = useTopics();

  const [search, setSearch] = useState("");
  const [activeTag, setActiveTag] = useState<TopicTag | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  const filtered = items.filter((t) => {
    const matchSearch = t.theme
      .toLowerCase()
      .includes(search.trim().toLowerCase());
    const matchTag = !activeTag || t.tag === activeTag;
    return matchSearch && matchTag;
  });

  const handleCreate = async (data: {
    theme: string;
    content: string;
    tag: TopicTag;
  }): Promise<boolean> => {
    if (!current) return false;
    const topic = await create({
      theme: data.theme,
      content: data.content,
      tag: data.tag,
      authorLogin: current.login,
    });
    return Boolean(topic);
  };

  return (
    <div className={styles.mainMainTopicContainer}>
      <div className={styles.wrapperHeader}>
        <h1>Топики</h1>
        <Search
          onChange={setSearch}
          value={search}
          placeholder="Поиск по топикам..."
        />
        <Button label="Создать" onClick={() => setModalOpen(true)} />
      </div>

      <div className={styles.tagFilter}>
        <div
          className={`${styles.tag} ${activeTag === null ? styles.tagActive : ""}`}
          onClick={() => setActiveTag(null)}
        >
          Все
        </div>
        {TAGS.map((tg) => (
          <div
            key={tg}
            className={`${styles.tag} ${activeTag === tg ? styles.tagActive : ""}`}
            onClick={() => setActiveTag(tg)}
          >
            {tg}
          </div>
        ))}
      </div>

      <div className={styles.wrapperContent}>
        {loading && <div className={styles.info}>Загрузка…</div>}
        {error && <div className={styles.error}>{error}</div>}

        {!loading && !error && filtered.length === 0 && (
          <div className={styles.info}>Топиков нет</div>
        )}

        {filtered.length > 0 && (
          <div className={styles.topicsGrid}>
            {filtered.map((t) => (
              <div
                key={t.id}
                className={styles.topicCard}
                onClick={() => onOpenTopic(t.id)}
              >
                <div className={styles.topicTop}>
                  <div className={styles.topicTheme}>
                    <MessageText text={t.theme} />
                  </div>
                  <div className={styles.topicTag}>{t.tag}</div>
                </div>
                {t.content && (
                  <div className={styles.topicPreview}>
                    <MessageText text={t.content} />
                  </div>
                )}
                <div className={styles.topicMeta}>
                  Автор: {t.authorLogin} ·{" "}
                  {new Date(t.createdAt).toLocaleDateString()}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <TopicModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onSubmit={handleCreate}
      />
    </div>
  );
}
