import {
  forwardRef,
  useEffect,
  useRef,
  useState,
  type InputHTMLAttributes,
  type ReactElement,
} from "react";
import EmojiPicker from "../widgets/EmojiPicker/EmojiPicker";
import styles from "./Input.module.css";

type InputVariant = "primary" | "secondary";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  variant?: InputVariant;
  label?: string;
  error?: string;
  /** Показывать кнопку выбора эмодзи */
  withEmoji?: boolean;
}

const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { variant = "primary", label, error, className, withEmoji = false, ...rest },
  ref,
): ReactElement {
  const localRef = useRef<HTMLInputElement | null>(null);
  const emojiWrapRef = useRef<HTMLDivElement>(null);
  const [pickerOpen, setPickerOpen] = useState(false);

  useEffect(() => {
    if (!pickerOpen) return;

    const handleClickOutside = (e: MouseEvent) => {
      if (
        emojiWrapRef.current &&
        !emojiWrapRef.current.contains(e.target as Node)
      ) {
        setPickerOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [pickerOpen]);

  const setRef = (el: HTMLInputElement | null) => {
    localRef.current = el;
    if (typeof ref === "function") ref(el);
    else if (ref) ref.current = el;
  };

  const insertEmoji = (id: string) => {
    const input = localRef.current;
    if (!input) return;
    console.warn(input);
    const token = ` :${id}: `;
    const start = input.selectionStart ?? input.value.length;
    const end = input.selectionEnd ?? input.value.length;
    const next = input.value.slice(0, start) + token + input.value.slice(end);

    const setter = Object.getOwnPropertyDescriptor(
      window.HTMLInputElement.prototype,
      "value",
    )?.set;
    setter?.call(input, next);
    input.dispatchEvent(new Event("input", { bubbles: true }));

    requestAnimationFrame(() => {
      input.focus();
      const pos = start + token.length;
      input.setSelectionRange(pos, pos);
    });
  };

  return (
    <div className={styles.wrapper}>
      {label && <span className={styles.label}>{label}</span>}

      <div className={styles.inputRow}>
        <input
          ref={setRef}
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

        {withEmoji && (
          <div className={styles.emojiWrap} ref={emojiWrapRef}>
            <button
              type="button"
              className={styles.emojiButton}
              onClick={() => setPickerOpen((v) => !v)}
              title="Эмодзи"
            >
              😀
            </button>

            {pickerOpen && (
              <EmojiPicker
                onSelect={(id) => {
                  insertEmoji(id);
                  setPickerOpen(false);
                }}
                onClose={() => setPickerOpen(false)}
              />
            )}
          </div>
        )}
      </div>

      {error && <span className={styles.error}>{error}</span>}
    </div>
  );
});

export default Input;
