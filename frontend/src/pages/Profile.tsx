import { useEffect, useState, type ReactElement } from "react";
import { useNavigate } from "react-router-dom";
import Button from "../shared/Button";
import { useAuth, useUsers } from "../stores/user.store";
import { useTopics } from "../stores/topic.store";
import Title from "../shared/Title";

import styles from "./Profile.module.css";

export default function Profile(): ReactElement {
  const navigate = useNavigate();
  const { current } = useAuth();
  const { update } = useUsers();
  const { items: topics, fetchAll } = useTopics();

  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(current?.name ?? "");
  const [email, setEmail] = useState(current?.email ?? "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  useEffect(() => {
    if (current) {
      setName(current.name);
      setEmail(current.email);
    }
  }, [current]);

  if (!current) {
    return (
      <div className={styles.mainProfileContainer}>
        <div className={styles.info}>Вы не авторизованы</div>
      </div>
    );
  }

  const myTopics = topics.filter((t) => t.authorLogin === current.login);

  const handleSave = async () => {
    if (!name.trim() || !email.trim()) {
      setError("Имя и email обязательны");
      return;
    }

    setSaving(true);
    setError(null);
    const updated = await update(current.id, {
      name: name.trim(),
      email: email.trim(),
    });
    setSaving(false);

    if (updated) {
      setEditing(false);
    } else {
      setError("Не удалось сохранить");
    }
  };

  return (
    <div className={styles.mainProfileContainer}>
      <Title title={`Профиль ${current.login}`} />
      <div className={styles.header}>
        <div className={styles.back} onClick={() => navigate("/main")}>
          ← Назад
        </div>
        <h1 className={styles.title}>Профиль</h1>
      </div>

      <div className={styles.card}>
        <div className={styles.avatar}>
          {current.name.slice(0, 1).toUpperCase()}
        </div>

        <div className={styles.infoBlock}>
          <div className={styles.row}>
            <span className={styles.label}>Логин</span>
            <span className={styles.value}>{current.login}</span>
          </div>
          <div className={styles.row}>
            <span className={styles.label}>Роль</span>
            <span className={styles.role}>{current.role}</span>
          </div>
          <div className={styles.row}>
            <span className={styles.label}>Достижения</span>
            <span className={styles.value}>{current.achievements ?? "—"}</span>
          </div>
        </div>
      </div>

      <div className={styles.card}>
        {editing ? (
          <div className={styles.form}>
            <div className={styles.field}>
              <span className={styles.label}>Имя</span>
              <input
                className={styles.input}
                value={name}
                onChange={(e) => setName(e.target.value)}
                disabled={saving}
              />
            </div>
            <div className={styles.field}>
              <span className={styles.label}>Email</span>
              <input
                className={styles.input}
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={saving}
              />
            </div>
            {error && <div className={styles.error}>{error}</div>}
            <div className={styles.actions}>
              <Button
                variant="secondary"
                label="Отмена"
                onClick={saving ? undefined : () => setEditing(false)}
                disabled={saving}
              />
              <Button
                label={saving ? "Сохранение…" : "Сохранить"}
                onClick={saving ? undefined : handleSave}
                disabled={saving}
              />
            </div>
          </div>
        ) : (
          <div className={styles.infoBlock}>
            <div className={styles.row}>
              <span className={styles.label}>Имя</span>
              <span className={styles.value}>{current.name}</span>
            </div>
            <div className={styles.row}>
              <span className={styles.label}>Email</span>
              <span className={styles.value}>{current.email}</span>
            </div>
            <div className={styles.actions}>
              <Button label="Редактировать" onClick={() => setEditing(true)} />
            </div>
          </div>
        )}
      </div>

      <div className={styles.card}>
        <div className={styles.sectionTitle}>Мои топики</div>
        {myTopics.length === 0 ? (
          <div className={styles.info}>Пока нет топиков</div>
        ) : (
          <div className={styles.topicsList}>
            {myTopics.map((t) => (
              <div
                key={t.id}
                className={styles.topicRow}
                onClick={() => navigate(`/topics/${t.id}`)}
              >
                <div className={styles.topicTheme}>{t.theme}</div>
                <div className={styles.topicMeta}>{t.tag}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
