import type { Users } from "../db/schema";
import { consts } from "../consts/consts";

interface ValidationError {
  message: string;
}

export function authValidations(data: Partial<Users>): ValidationError | null {
  if (!data) return { message: "Некорректные данные" };

  if (!data.login || !data.password) {
    return { message: "login и password обязательны" };
  }

  if (data.email && !isValidEmail(data.email)) {
    return { message: "Некорректный email" };
  }

  if (data.login.length < consts.MIN_LENGTH_LOGIN) {
    return {
      message: `Логин должен быть длиннее ${consts.MIN_LENGTH_LOGIN} символов`,
    };
  }

  if (!data.name || data.name.length < consts.MIN_LENGTH_NAME) {
    return {
      message: `Имя должно быть длиннее  ${consts.MIN_LENGTH_NAME} символов`,
    };
  }

  if (data.password.length < consts.MIN_LENGTH_PASSWORD) {
    return {
      message: `Пароль должен быть длиннее  ${consts.MIN_LENGTH_PASSWORD} символов`,
    };
  }

  return null;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function isValidEmail(value: string): boolean {
  return EMAIL_RE.test(value.trim());
}
