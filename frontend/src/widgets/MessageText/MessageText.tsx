import type { ReactElement } from "react";
import { ALL_EMOJIS } from "../EmojiPicker/emojis";
import styles from "./MessageText.module.css";

interface MessageTextProps {
  text: string;
}

const TOKEN_RE = /:([a-z0-9_-]+):/gi;

export default function MessageText({ text }: MessageTextProps): ReactElement {
  const parts: ReactElement[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = TOKEN_RE.exec(text)) !== null) {
    const [full, id] = match;
    const entry = ALL_EMOJIS[id.toLowerCase()];

    if (match.index > lastIndex) {
      parts.push(
        <span key={`t-${lastIndex}`}>
          {text.slice(lastIndex, match.index)}
        </span>,
      );
    }

    if (entry) {
      parts.push(
        <img
          key={`e-${match.index}`}
          src={entry.src16}
          alt={id}
          title={`:${id}:`}
          className={styles.emoji}
        />,
      );
    } else {
      parts.push(<span key={`u-${match.index}`}>{full}</span>);
    }

    lastIndex = match.index + full.length;
  }

  if (lastIndex < text.length) {
    parts.push(<span key={`t-${lastIndex}`}>{text.slice(lastIndex)}</span>);
  }

  return <div className={styles.root}>{parts}</div>;
}
