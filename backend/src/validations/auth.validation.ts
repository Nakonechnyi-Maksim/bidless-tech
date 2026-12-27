import type { Users } from "../db/schema";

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

  if (data.login.length < 4) {
    return { message: "Логин должен быть длиннее 3 символов" };
  }

  if (!data.name || data.name.length < 4) {
    return { message: "Имя должно быть длиннее 3 символов" };
  }

  if (data.password.length < 8) {
    return { message: "Пароль должен быть длиннее 8 символов" };
  }

  return null;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function isValidEmail(value: string): boolean {
  return EMAIL_RE.test(value.trim());
}
