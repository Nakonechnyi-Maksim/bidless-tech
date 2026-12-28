import { consts } from "../consts/consts";
import { normalizeText } from "../utils/text";

interface ValidationError {
  message: string;
}

export function messageValidations(
  data: { content?: string } | null | undefined,
): ValidationError | null {
  if (!data) return { message: "Некорректные данные" };

  const content = normalizeText(data.content ?? "");

  if (!content) return { message: "Сообщение не может быть пустым" };

  if (content.length <= consts.MIN_LENGTH_MESSAGE_CONTENT) {
    return { message: "Сообщение слишком короткое" };
  }

  if (content.length > consts.MAX_LENGTH_MESSAGE_CONTENT) {
    return {
      message: `Сообщение слишком длинное (макс. ${consts.MAX_LENGTH_MESSAGE_CONTENT} символов)`,
    };
  }

  return null;
}
