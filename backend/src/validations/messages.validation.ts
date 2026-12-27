interface ValidationError {
  message: string;
}

export function messageValidations(
  data: { content?: string } | null | undefined,
): ValidationError | null {
  if (!data) return { message: "Некорректные данные" };

  const content = data.content?.trim();

  if (!content) {
    return { message: "Сообщение не может быть пустым" };
  }

  if (content.length < 1) {
    return { message: "Сообщение слишком короткое" };
  }

  if (content.length > 500) {
    return { message: "Сообщение слишком длинное (макс. 2000 символов)" };
  }

  return null;
}
