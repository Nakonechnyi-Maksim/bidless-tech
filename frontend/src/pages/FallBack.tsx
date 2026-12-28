import { useCallback, useEffect, useRef, type ReactElement } from "react";
import {
  isRouteErrorResponse,
  useLocation,
  useNavigate,
  useRouteError,
} from "react-router-dom";
import starSrc from "../assets/star.png";
import styles from "./FallBack.module.css";

interface FallBackProps {
  error?: string;
}

const ERROR_META: Record<
  string,
  { title: string; description: string; status: string }
> = {
  "404": {
    title: "Lost in orbit.",
    description:
      "Запрошенная страница не найдена. Вернитесь на главную, чтобы продолжить работу.",
    status: "404",
  },
  "500": {
    title: "System failure.",
    description:
      "Внутренняя ошибка сервера. Попробуйте позже или вернитесь на главную.",
    status: "500",
  },
  "403": {
    title: "Access denied.",
    description: "У вас нет доступа к этой странице.",
    status: "403",
  },
  default: {
    title: "Lost in orbit.",
    description:
      "Запрошенная страница не найдена. Вернитесь на главную, чтобы продолжить работу.",
    status: "404",
  },
};

export default function FallBack({
  error = "404",
}: FallBackProps): ReactElement {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const routeError = useRouteError();
  const homeRef = useRef<HTMLButtonElement>(null);

  const status = isRouteErrorResponse(routeError)
    ? String(routeError.status)
    : error;

  const meta = ERROR_META[status] ?? ERROR_META.default;

  const goHome = useCallback(
    () => navigate("/", { replace: true }),
    [navigate],
  );

  const goBack = useCallback(() => {
    navigate(-1);
  }, [navigate]);

  useEffect(() => {
    const previousTitle = document.title;
    document.title = `${meta.status} — bidless.tech`;
    return () => {
      document.title = previousTitle;
    };
  }, [meta.status]);

  useEffect(() => {
    homeRef.current?.focus();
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
      ) {
        return;
      }

      const target = event.target as Element | null;
      if (
        target &&
        target.closest(
          'a, button, input, textarea, select, [contenteditable]:not([contenteditable="false"]), [role="button"]',
        )
      ) {
        return;
      }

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
  }, [goHome, goBack]);

  return (
    <div className={styles.root} data-status={meta.status}>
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
            <dd className={styles.mint}>{meta.status}</dd>
          </div>
          <div>
            <dt>Request path</dt>
            <dd>{pathname}</dd>
          </div>
        </dl>

        <h1>{meta.title}</h1>
        <p>{meta.description}</p>

        <p className={styles.mint}>
          Awaiting user input{" "}
          <span className={styles.cursor} aria-hidden="true" />
        </p>
      </main>

      <footer className={styles.footer}>
        <nav className={styles.actions} aria-label="Восстановление">
          <button ref={homeRef} type="button" onClick={goHome}>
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
