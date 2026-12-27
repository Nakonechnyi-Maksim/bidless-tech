import { memo, type ReactElement } from "react";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { ALL_EMOJIS } from "../EmojiPicker/emojis";
import rehypeHighlight from "rehype-highlight";
import "highlight.js/styles/github-dark.css";
import styles from "./MessageText.module.css";

interface MessageTextProps {
  text: string;
}

const TOKEN_RE = /:([a-z0-9_-]+):/gi;

// «Голые» домены: artel-spb.redsock.ru, example.com/path
const BARE_DOMAIN_RE =
  /\b((?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,}(?:\/[^\s<>"']*)?)/gi;

// Уже размеченные ссылки / markdown-ссылки / autolink — не трогаем
const ALREADY_LINK_RE =
  /(https?:\/\/[^\s]+|www\.[^\s]+|\[[^\]]*\]\([^)]*\)|<[^>]+>)/gi;

function replaceEmojis(text: string): string {
  return text.replace(TOKEN_RE, (full, id: string) => {
    const entry = ALL_EMOJIS[id.toLowerCase()];
    if (!entry) return full;
    return `![${id}](${entry.src16})`;
  });
}

/**
 * Превращает «голые» домены в markdown-ссылки,
 * не затрагивая уже существующие ссылки и markdown-разметку.
 */
const CODE_BLOCK_RE = /```[\s\S]*?```|`[^`]*`/g;

function linkifyBareDomains(text: string): string {
  // 1. Вырезаем блоки кода и inline-код, чтобы не трогать их
  const codeParts: string[] = [];
  const withoutCode = text.replace(CODE_BLOCK_RE, (match) => {
    codeParts.push(match);
    return `\u0000CODE${codeParts.length - 1}\u0000`;
  });

  // 2. Линкуем голые домены в оставшемся тексте
  const parts: string[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  ALREADY_LINK_RE.lastIndex = 0;
  while ((match = ALREADY_LINK_RE.exec(withoutCode)) !== null) {
    const [full] = match;

    if (match.index > lastIndex) {
      parts.push(
        withoutCode
          .slice(lastIndex, match.index)
          .replace(
            BARE_DOMAIN_RE,
            (domain) => `[${domain}](https://${domain})`,
          ),
      );
    }

    parts.push(full);
    lastIndex = match.index + full.length;
  }

  if (lastIndex < withoutCode.length) {
    parts.push(
      withoutCode
        .slice(lastIndex)
        .replace(BARE_DOMAIN_RE, (domain) => `[${domain}](https://${domain})`),
    );
  }

  // 3. Возвращаем блоки кода обратно
  return parts
    .join("")
    .replace(/\u0000CODE(\d+)\u0000/g, (_, i) => codeParts[Number(i)]);
}

function MessageText({ text }: MessageTextProps): ReactElement {
  const withEmojis = replaceEmojis(text);
  const withLinks = linkifyBareDomains(withEmojis);

  return (
    <div className={styles.root}>
      <Markdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[rehypeHighlight]}
        components={{
          img: ({ src, alt }) => (
            <img src={src} alt={alt} className={styles.emoji} />
          ),
          a: ({ href, children }) => (
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.link}
            >
              {children}
            </a>
          ),
        }}
      >
        {withLinks}
      </Markdown>
    </div>
  );
}

export default memo(MessageText);
