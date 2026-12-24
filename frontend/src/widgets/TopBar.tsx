import type { ReactElement } from "react";
import Button from "../shared/Button";
import styles from "./TopBar.module.css";
import { useAuth } from "../stores/user.store";

// const routes = [
//   {
//     path: "",
//     name: "Главная",
//   },
//   {
//     path: "",
//     name: "Форум",
//   },
// ];

export default function TopBar(): ReactElement {
  const { logout, current } = useAuth();
  return (
    <div className={styles.mainTopBarContainer}>
      <div className={styles.wrapperBar}>
        <h1>Komorka</h1>
        {/* <ul className={styles.wrapperList}>
          {routes.map((el) => (
            <li>
              <Button label={el.name} />
            </li>
          ))}
        </ul> */}
        <Button label={"Выйти"} onClick={logout} />
        <p>{current?.login}</p>
      </div>
    </div>
  );
}
