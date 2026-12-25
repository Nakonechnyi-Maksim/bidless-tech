import { type ReactElement, useState } from "react";
import MainTopic from "../widgets/MainTopic";
import MainChat from "../widgets/MainChat";
import styles from "./Main.module.css";

interface MainProps {
  onOpenTopic: (topicId: number) => void;
}

export default function Main({ onOpenTopic }: MainProps): ReactElement {
  const [chatOpen, setChatOpen] = useState(false);

  return (
    <div
      className={`${styles.mainMainContainer} ${chatOpen ? styles.chatOpen : ""}`}
    >
      <MainTopic onOpenTopic={onOpenTopic} />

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
