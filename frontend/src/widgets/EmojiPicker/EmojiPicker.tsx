import { useEffect, type ReactElement } from "react";
import { EMOJIS } from "./emojis";
import styles from "./EmojiPicker.module.css";

interface EmojiPickerProps {
  onSelect: (id: string) => void;
  onClose: () => void;
}

export default function EmojiPicker({
  onSelect,
  onClose,
}: EmojiPickerProps): ReactElement {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };

    document.addEventListener("keydown", onKey);

    return () => {
      document.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  return (
    <div className={styles.picker}>
      <div className={styles.grid}>
        {EMOJIS.map((item) => (
          <div
            key={item.id}
            className={styles.cell}
            onClick={() => onSelect(item.id)}
            title={item.id}
          >
            <img src={item.src32} alt={item.id} className={styles.gif} />
          </div>
        ))}
      </div>
    </div>
  );
}
