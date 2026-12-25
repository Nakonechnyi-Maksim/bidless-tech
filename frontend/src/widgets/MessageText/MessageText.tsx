import type { ReactElement } from "react";
import { ALL_EMOJIS } from "../EmojiPicker/emojis";
import styles from "./MessageText.module.css";

interface MessageTextProps {
  text: string;
}

const TOKEN_RE = /:([a-z0-9_-]+):/gi;

// Ссылки: http(s), www, mailto, и «голые» домены
const URL_RE =
  /(https?:\/\/[^\s<>"']+|www\.[^\s<>"']+|mailto:[^\s<>"']+|\b(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,}(?:\/[^\s<>"']*)?)/gi;

interface Segment {
  type: "text" | "emoji" | "link";
  value: string;
  emojiSrc?: string;
  href?: string;
}

function parse(text: string): Segment[] {
  const segments: Segment[] = [];
  let index = 0;

  while (index < text.length) {
    TOKEN_RE.lastIndex = index;
    const emojiMatch = TOKEN_RE.exec(text);
    const emojiPos = emojiMatch ? emojiMatch.index : Infinity;

    URL_RE.lastIndex = index;
    const urlMatch = URL_RE.exec(text);
    const urlPos = urlMatch ? urlMatch.index : Infinity;

    const nextPos = Math.min(emojiPos, urlPos);

    if (nextPos === Infinity) {
      segments.push({ type: "text", value: text.slice(index) });
      break;
    }

    if (nextPos > index) {
      segments.push({ type: "text", value: text.slice(index, nextPos) });
    }

    if (emojiPos <= urlPos && emojiMatch) {
      const [full, id] = emojiMatch;
      const entry = ALL_EMOJIS[id.toLowerCase()];
      if (entry) {
        segments.push({ type: "emoji", value: full, emojiSrc: entry.src16 });
      } else {
        segments.push({ type: "text", value: full });
      }
      index = emojiPos + full.length;
    } else if (urlMatch) {
      const [raw] = urlMatch;
      const href = /^(https?:\/\/|mailto:)/i.test(raw) ? raw : `https://${raw}`;
      segments.push({ type: "link", value: raw, href });
      index = urlPos + raw.length;
    } else {
      break;
    }
  }

  return segments;
}

export default function MessageText({ text }: MessageTextProps): ReactElement {
  const segments = parse(text);

  return (
    <div className={styles.root}>
      {segments.map((seg, i) => {
        if (seg.type === "emoji" && seg.emojiSrc) {
          return (
            <img
              key={`e-${i}`}
              src={seg.emojiSrc}
              alt={seg.value}
              title={seg.value}
              className={styles.emoji}
            />
          );
        }

        if (seg.type === "link" && seg.href) {
          return (
            <a
              key={`l-${i}`}
              href={seg.href}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.link}
            >
              {seg.value}
            </a>
          );
        }

        return <span key={`t-${i}`}>{seg.value}</span>;
      })}
    </div>
  );
}
