import { useState, type ReactElement } from "react";
import Button from "../shared/Button";
import { useAuth } from "../stores/user.store";
import styles from "./Auth.module.css";
import Input from "../shared/Input";
import { useNavigate } from "react-router-dom";

export default function Login(): ReactElement {
  const navigate = useNavigate();
  const { auth, authLoading, authError } = useAuth();
  const [login, setLoginValue] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = async () => {
    if (!login || !password) return;
    const user = await auth({ login, password });
    if (user) navigate("/main");
  };

  return (
    <div className={styles.root}>
      <div className={styles.card}>
        <div className={styles.back} onClick={() => navigate("/")}>
          ← Назад
        </div>

        <h1 className={styles.title}>Вход</h1>

        <div className={styles.form}>
          <Input
            placeholder="Логин"
            value={login}
            onChange={(e) => setLoginValue(e.target.value)}
          />

          <Input
            variant="secondary"
            label="Пароль"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          <Button
            variant="primary"
            label={authLoading ? "Вход…" : "Войти"}
            onClick={authLoading ? undefined : handleSubmit}
            disabled={authLoading}
          />

          {authError && <div className={styles.error}>{authError}</div>}
        </div>

        <div className={styles.switch}>
          Нет аккаунта?{" "}
          <span className={styles.link} onClick={() => navigate("/register")}>
            Зарегистрироваться
          </span>
        </div>
      </div>
    </div>
  );
}
