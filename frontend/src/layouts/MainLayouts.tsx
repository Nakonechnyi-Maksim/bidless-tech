import type { ReactElement } from "react";
import { Outlet } from "react-router-dom";
import TopBar from "../widgets/TopBar";
import styles from "./MainLayouts.module.css";

export default function MainLayouts(): ReactElement {
  return (
    <div className={styles.mainMainLayoutsContainer}>
      <TopBar />
      <Outlet />
    </div>
  );
}
