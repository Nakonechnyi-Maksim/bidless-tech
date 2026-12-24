import type { ButtonHTMLAttributes, ReactElement } from "react";
import styles from "./Button.module.css";

type ButtonVariant = "primary" | "secondary" | "ghost";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  label: string;
}

export default function Button({
  variant = "primary",
  label,
  className,
  ...rest
}: ButtonProps): ReactElement {
  return (
    <button
      className={[styles.root, styles[variant], className]
        .filter(Boolean)
        .join(" ")}
      {...rest}
    >
      {label}
    </button>
  );
}
