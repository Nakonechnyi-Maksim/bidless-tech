import { type ReactElement, useEffect } from "react";
import { Outlet } from "react-router-dom";
import TopBar from "../widgets/TopBar";
import styles from "./MainLayouts.module.css";
import { usePresenceStore } from "../stores/presence.store";
import { connectChatSocket, chatSocket } from "../socket/socket";

export default function MainLayouts(): ReactElement {
  const setOnline = usePresenceStore((s) => s.setOnline);

  useEffect(() => {
    let active = true;

    connectChatSocket()
      .then((socket) => {
        if (!active) return;
        socket.on("online:count", setOnline);
      })
      .catch((e) => console.error("Socket connect error:", e));

    return () => {
      active = false;
      chatSocket.off("online:count", setOnline);
    };
  }, [setOnline]);
  return (
    <div className={styles.mainMainLayoutsContainer}>
      <TopBar />
      <Outlet />
    </div>
  );
}
