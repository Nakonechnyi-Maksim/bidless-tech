const modules = import.meta.glob("../../assets/emojis/**/*.gif", {
  eager: true,
  query: "?url",
  import: "default",
}) as Record<string, string>;

export interface EmojiItem {
  id: string;
  src32: string;
  src16: string;
}

export interface EmojiCategory {
  id: string;
  label: string;
  items: EmojiItem[];
}

/**
 * Пути вида:
 *   ../../assets/emojis/32x32/smile.gif
 *   ../../assets/emojis/16x16/smile.gif
 */
function buildEmojis(): EmojiItem[] {
  const map: Record<string, { src32?: string; src16?: string }> = {};

  for (const [path, src] of Object.entries(modules)) {
    const fileName = path.split("/").pop()!;
    const id = fileName.replace(/\.gif$/i, "");
    const size = path.includes("/32x32/")
      ? "32"
      : path.includes("/16x16/")
        ? "16"
        : "";

    if (!size) continue; // игнорируем файлы вне папок размеров

    if (!map[id]) map[id] = {};
    if (size === "32") map[id].src32 = src;
    else map[id].src16 = src;
  }

  return Object.entries(map)
    .map(([id, pair]) => ({
      id,
      src32: pair.src32 ?? pair.src16 ?? "",
      src16: pair.src16 ?? pair.src32 ?? "",
    }))
    .sort((a, b) => a.id.localeCompare(b.id));
}

export const EMOJIS: EmojiItem[] = buildEmojis();

export const ALL_EMOJIS: Record<string, { src32: string; src16: string }> =
  Object.fromEntries(
    EMOJIS.map((e) => [e.id, { src32: e.src32, src16: e.src16 }]),
  );
