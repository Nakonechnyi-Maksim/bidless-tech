import type { ReactElement } from "react";
import MainTopic from "../widgets/MainTopic";
import MainChat from "../widgets/MainChat";
import styles from "./Main.module.css";

interface MainProps {
  onOpenTopic: (topicId: number) => void;
}

export default function Main({ onOpenTopic }: MainProps): ReactElement {
  return (
    <div className={styles.mainMainContainer}>
      <MainTopic onOpenTopic={onOpenTopic} />
      <MainChat />
    </div>
  );
}
