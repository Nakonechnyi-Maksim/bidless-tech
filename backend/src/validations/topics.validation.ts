import { consts } from "../consts/consts";
import { normalizeText } from "../utils/text";

interface ValidationError {
  message: string;
}

export interface TopicValidationData {
  theme?: string;
  content?: string;
  authorId?: number;
}

export function topicValidations(
  data: TopicValidationData | null | undefined,
  mode: "create" | "edit" = "create",
): ValidationError | null {
  if (!data) return { message: "Некорректные данные" };

  const theme = normalizeText(data.theme ?? "");

  if (!theme) {
    return { message: "Введите название топика" };
  }

  if (theme.length > consts.MAX_LENGTH_TOPIC_THEME) {
    return {
      message: `Название слишком длинное (макс. ${consts.MAX_LENGTH_TOPIC_THEME} символов)`,
    };
  }

  if (
    mode === "create" &&
    (data.authorId === undefined || data.authorId === null)
  ) {
    return { message: "authorId обязателен" };
  }

  if (data.content !== undefined) {
    const content = normalizeText(data.content);

    if (content.length > consts.MAX_LENGTH_TOPIC_CONTENT) {
      return {
        message: `Контент слишком длинный (макс. ${consts.MAX_LENGTH_TOPIC_CONTENT} символов)`,
      };
    }
  }

  return null;
}
