import type { ChangeEvent, ReactElement } from "react";
import styles from "./Search.module.css";

interface SearchProps {
  value: string;
  onChange: (value: string) => void;
  onSearch?: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
}

export default function Search({
  value,
  onChange,
  onSearch,
  placeholder = "Поиск…",
  disabled = false,
}: SearchProps): ReactElement {
  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    onChange(e.target.value);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && onSearch) {
      onSearch(value);
    }
  };

  return (
    <div className={styles.root}>
      <input
        className={styles.input}
        type="search"
        value={value}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        disabled={disabled}
      />
      <button
        className={styles.button}
        type="button"
        onClick={() => onSearch?.(value)}
        disabled={disabled}
        aria-label="Искать"
      >
        Найти
      </button>
    </div>
  );
}
