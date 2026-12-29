const INVISIBLE_RE =
  /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F-\u009F\u00A0\u00AD\u034F\u061C\u115F\u1160\u17B4\u17B5\u180B-\u180F\u2000-\u200F\u2028-\u202F\u205F-\u206F\u2800\u3164\uFE00-\uFE0F\uFEFF\uFFA0\uFFF9-\uFFFB]/g;

export function normalizeText(value: string): string {
  return value.replace(INVISIBLE_RE, "").replace(/\s+/gu, " ").trim();
}

/**
 * Проверяет наличие кириллических символов.
 */
export function hasCyrillic(value: string): boolean {
  return /\p{Script=Cyrillic}/u.test(value);
}

/**
 * Проверяет наличие видимого текста.
 */
export function hasVisibleText(value: string): boolean {
  return normalizeText(value).length > 0;
}

/**
 * Проверяет подозрительные пробелы и Unicode-символы
 * между буквами и цифрами.
 */
export function hasHiddenCharacters(value: string): boolean {
  // Невидимые символы из списка
  if (INVISIBLE_RE.test(value)) {
    INVISIBLE_RE.lastIndex = 0;
    return true;
  }

  INVISIBLE_RE.lastIndex = 0;

  // Несколько пробелов подряд
  if (/[^\S\r\n]{2,}/u.test(value)) {
    return true;
  }

  // Пробелы между буквами или цифрами
  if (/[\p{L}\p{N}][\s\p{Z}]+[\p{L}\p{N}]/u.test(value)) {
    return true;
  }

  // Unicode-символы форматирования
  if (/\p{Cf}/u.test(value)) {
    return true;
  }

  return false;
}

/**
 * Строгая проверка текста для регистрации.
 */
export function isValidText(value: string): boolean {
  return (
    hasVisibleText(value) && !hasHiddenCharacters(value) && !hasCyrillic(value)
  );
}
