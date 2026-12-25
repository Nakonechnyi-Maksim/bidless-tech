import { type ReactElement, useState } from "react";
import MainTopic from "../widgets/MainTopic";
import MainChat from "../widgets/MainChat";
import { useNavigate } from "react-router-dom";
import styles from "./Main.module.css";
import Title from "../shared/Title";

export default function Main(): ReactElement {
  const navigate = useNavigate();
  const [chatOpen, setChatOpen] = useState(false);

  return (
    <div
      className={`${styles.mainMainContainer} ${chatOpen ? styles.chatOpen : ""}`}
    >
      <Title title="Главная" />
      <MainTopic onOpenTopic={(id) => navigate(`/topics/${id}`)} />
      <div className={styles.chatWrap}>
        <MainChat />
      </div>

      <button
        className={styles.chatToggle}
        onClick={() => setChatOpen((v) => !v)}
        aria-label={chatOpen ? "Закрыть чат" : "Открыть чат"}
      >
        {chatOpen ? "×" : "💬"}
      </button>
    </div>
  );
}
