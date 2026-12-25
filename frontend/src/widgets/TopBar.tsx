import type { ReactElement } from "react";
import { useNavigate } from "react-router-dom";
import Button from "../shared/Button";
import { useAuth } from "../stores/user.store";
import styles from "./TopBar.module.css";

export default function TopBar(): ReactElement {
  const navigate = useNavigate();
  const { logout, current } = useAuth();

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  return (
    <div className={styles.mainTopBarContainer}>
      <div className={styles.wrapperBar}>
        <h1 className={styles.brand} onClick={() => navigate("/main")}>
          Komorka
        </h1>

        <div className={styles.actions}>
          {current && (
            <div
              className={styles.user}
              onClick={() => navigate("/profile")}
              title="Профиль"
            >
              <span className={styles.avatar}>
                {current.name.slice(0, 1).toUpperCase()}
              </span>
              <span className={styles.login}>{current.login}</span>
            </div>
          )}

          <Button label="Выйти" onClick={handleLogout} />
        </div>
      </div>
    </div>
  );
}
