const INVISIBLE_RE =
  /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F-\u009F\u00A0\u00AD\u034F\u061C\u115F\u1160\u17B4\u17B5\u180B-\u180F\u2000-\u200F\u2028-\u202F\u205F-\u206F\u2800\u3164\uFE00-\uFE0F\uFEFF\uFFA0\uFFF9-\uFFFB]/g;

export function normalizeText(value: string): string {
  return value.replace(INVISIBLE_RE, "").replace(/\s+/g, " ").trim();
}

export function hasVisibleText(value: string): boolean {
  return normalizeText(value).length > 0;
}
