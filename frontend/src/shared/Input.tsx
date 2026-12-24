import { forwardRef, type InputHTMLAttributes, type ReactElement } from "react";
import styles from "./Input.module.css";

type InputVariant = "primary" | "secondary";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  variant?: InputVariant;
  label?: string;
  error?: string;
}

const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { variant = "primary", label, error, className, ...rest },
  ref,
): ReactElement {
  return (
    <div className={styles.wrapper}>
      {label && <span className={styles.label}>{label}</span>}
      <input
        ref={ref}
        className={[
          styles.root,
          styles[variant],
          error ? styles.invalid : "",
          className,
        ]
          .filter(Boolean)
          .join(" ")}
        {...rest}
      />
      {error && <span className={styles.error}>{error}</span>}
    </div>
  );
});

export default Input;
