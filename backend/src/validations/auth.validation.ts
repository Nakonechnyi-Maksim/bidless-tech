import type { Users } from "../db/schema";
import { consts } from "../consts/consts";
import {
  hasCyrillic,
  hasHiddenCharacters,
  hasVisibleText,
} from "../utils/text";

interface ValidationError {
  message: string;
}

export function authValidations(data: Partial<Users>): ValidationError | null {
  if (!data) {
    return { message: "Некорректные данные" };
  }

  const { login, password, email, name } = data;

  // Обязательные поля
  if (!login || !password) {
    return { message: "login и password обязательны" };
  }

  if (!name || !email) {
    return { message: "name и email обязательны" };
  }

  if (hasCyrillic(login) || hasCyrillic(password) || hasCyrillic(email)) {
    return { message: "Кириллица запрещена" };
  }

  if (
    hasHiddenCharacters(login) ||
    hasHiddenCharacters(password) ||
    hasHiddenCharacters(email) ||
    hasHiddenCharacters(name)
  ) {
    return { message: "Обнаружены недопустимые символы" };
  }

  if (
    !hasVisibleText(login) ||
    !hasVisibleText(password) ||
    !hasVisibleText(email) ||
    !hasVisibleText(name)
  ) {
    return { message: "Проверьте введенные данные" };
  }

  if (!isValidEmail(email)) {
    return { message: "Некорректный email" };
  }

  if (login.length < consts.MIN_LENGTH_LOGIN) {
    return {
      message: `Логин должен быть длиннее ${consts.MIN_LENGTH_LOGIN} символов`,
    };
  }

  if (name.length < consts.MIN_LENGTH_NAME) {
    return {
      message: `Имя должно быть длиннее ${consts.MIN_LENGTH_NAME} символов`,
    };
  }

  if (password.length < consts.MIN_LENGTH_PASSWORD) {
    return {
      message: `Пароль должен быть длиннее ${consts.MIN_LENGTH_PASSWORD} символов`,
    };
  }

  return null;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function isValidEmail(value: string): boolean {
  return EMAIL_RE.test(value.trim());
}
