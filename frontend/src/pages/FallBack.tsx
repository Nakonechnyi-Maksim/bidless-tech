import { useCallback, useEffect, type ReactElement } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import starSrc from "../assets/star.png";
import styles from "./FallBack.module.css";

interface FallBackProps {
  error: string;
}

export default function FallBack({ error }: FallBackProps): ReactElement {
  const navigate = useNavigate();
  const { pathname, key } = useLocation();
  const goHome = useCallback(
    () => navigate("/", { replace: true }),
    [navigate],
  );
  const goBack = useCallback(() => {
    // BrowserRouter tracks the index of entries created by the router.
    if (
      typeof window.history.state?.idx === "number" &&
      window.history.state.idx > 0
    ) {
      navigate(-1);
    } else {
      goHome();
    }
  }, [navigate, goHome]);

  useEffect(() => {
    const previousTitle = document.title;
    document.title = "404 — bidless.tech";
    return () => {
      document.title = previousTitle;
    };
  }, []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (
        event.defaultPrevented ||
        event.isComposing ||
        event.repeat ||
        event.altKey ||
        event.ctrlKey ||
        event.metaKey ||
        event.shiftKey
      )
        return;
      if (
        event.target instanceof Element &&
        event.target.closest(
          'a, button, input, textarea, select, [contenteditable]:not([contenteditable="false"]), [role="button"]',
        )
      )
        return;
      if (event.key === "Enter") {
        event.preventDefault();
        goHome();
      } else if (event.key === "Escape") {
        event.preventDefault();
        goBack();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [goHome, goBack, key]);

  return (
    <div className={styles.root}>
      <header className={styles.header}>
        <div className={styles.identity}>
          <p className={styles.brand}>bidless.tech</p>
          <p>System Recovery Interface</p>
          <p>HTTP Error Handler</p>
        </div>
        <div
          className={styles.badge}
          role="img"
          aria-label="Bidless Star Recovery System"
        >
          <svg viewBox="0 0 240 92" aria-hidden="true">
            <path
              d="M16 83 C12 20 85 -18 165 17 C183 25 197 38 205 51"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
            />
            <image href={starSrc} x="140" y="18" width="96" height="67" />
          </svg>
          <strong>bidless star</strong>
          <small>RECOVERY SYSTEM</small>
        </div>
      </header>
      <main className={styles.main}>
        <p>
          Initializing recovery interface ...{" "}
          <span className={styles.mint}>OK</span>
        </p>
        <dl className={styles.details}>
          <div>
            <dt>HTTP status</dt>
            <dd className={styles.mint}>{error}</dd>
          </div>
          <div>
            <dt>Request path</dt>
            <dd>{pathname}</dd>
          </div>
        </dl>
        <h1>Lost in orbit.</h1>
        <p>
          Запрошенная страница не найдена.
          <br />
          Вернитесь на главную, чтобы продолжить работу.
        </p>
        <p className={styles.mint}>
          Awaiting user input{" "}
          <span className={styles.cursor} aria-hidden="true" />
        </p>
      </main>
      <footer className={styles.footer}>
        <nav className={styles.actions} aria-label="Восстановление">
          <button type="button" onClick={goHome}>
            [Enter] На главную
          </button>
          <button type="button" onClick={goBack}>
            [Esc] Назад
          </button>
        </nav>
        <div>© {new Date().getFullYear()} bidless.tech</div>
      </footer>
    </div>
  );
}
