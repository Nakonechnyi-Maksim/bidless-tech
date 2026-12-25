import { useState, type ReactElement } from "react";
import Button from "../shared/Button";
import { useAuth, useUserStore } from "../stores/user.store";
import styles from "./Auth.module.css";
import Input from "../shared/Input";
import { useNavigate } from "react-router-dom";

export default function Register(): ReactElement {
  const navigate = useNavigate();
  const { create, auth } = useUserStore();
  const { authLoading, authError, clearError } = useAuth();

  const [name, setName] = useState("");
  const [login, setLogin] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = async () => {
    clearError();

    if (!name || !login || !email || !password) {
      useUserStore.setState({ authError: "Заполните все поля" });
      return;
    }

    const user = await create({ name, login, email, password });
    if (user) {
      await auth({ login, password });
      navigate("/main");
    }
  };

  return (
    <div className={styles.root}>
      <div className={styles.card}>
        <div className={styles.back} onClick={() => navigate("/")}>
          ← Назад
        </div>

        <h1 className={styles.title}>Регистрация</h1>

        <div className={styles.form}>
          <Input
            placeholder="Имя"
            label="Имя"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <Input
            placeholder="Логин"
            label="Логин"
            value={login}
            onChange={(e) => setLogin(e.target.value)}
          />
          <Input
            label="Email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <Input
            label="Пароль"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          <Button
            variant="primary"
            label={authLoading ? "Создание…" : "Создать аккаунт"}
            onClick={authLoading ? undefined : handleSubmit}
            disabled={authLoading}
          />

          {authError && <div className={styles.error}>{authError}</div>}
        </div>

        <div className={styles.switch}>
          Уже есть аккаунт?{" "}
          <span className={styles.link} onClick={() => navigate("/login")}>
            Войти
          </span>
        </div>
      </div>
    </div>
  );
}
