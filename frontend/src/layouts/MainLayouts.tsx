import { useEffect, useState, type ReactElement } from "react";
import Main from "../pages/Main";
import LandingPage from "../pages/LandingPage";
import LoginPage from "../pages/Login";
import Register from "../pages/Register";
import TopBar from "../widgets/TopBar";
import { useAuth } from "../stores/user.store";
import styles from "./MainLayouts.module.css";
import TopicPage from "../pages/TopicPage";

type Screen = "landing" | "login" | "register";

export default function MainLayouts(): ReactElement {
  const { current, initialized, restoreSession } = useAuth();
  const [screen, setScreen] = useState<Screen>("landing");
  const [topicId, setTopicId] = useState<number | null>(null);

  useEffect(() => {
    restoreSession();
  }, [restoreSession]);

  if (!initialized) {
    return (
      <div className={styles.mainMainLayoutsContainer}>
        <div className={styles.loading}>Загрузка…</div>
      </div>
    );
  }

  if (current) {
    return (
      <div className={styles.mainMainLayoutsContainer}>
        <TopBar />
        {topicId !== null ? (
          <TopicPage topicId={topicId} onBack={() => setTopicId(null)} />
        ) : (
          <Main onOpenTopic={setTopicId} />
        )}
      </div>
    );
  }

  if (screen === "login") {
    return (
      <LoginPage
        onBack={() => setScreen("landing")}
        onRegister={() => setScreen("register")}
      />
    );
  }
  if (screen === "register") {
    return (
      <Register
        onBack={() => setScreen("landing")}
        onLogin={() => setScreen("login")}
      />
    );
  }

  return (
    <LandingPage
      onLogin={() => setScreen("login")}
      onRegister={() => setScreen("register")}
    />
  );
}
