/**
 * Reglas del nombre de usuario, iguales a las del dominio del backend (Username). Aquí solo
 * sirven para avisar antes de enviar; quien decide es la API.
 */
export const USERNAME_MIN = 3;
export const USERNAME_MAX = 30;
const PATTERN = /^[a-z0-9]+(?:[._][a-z0-9]+)*$/;

export const USERNAME_HINT =
  "De 3 a 30 caracteres: letras sin tilde, números, punto o guion bajo (no al inicio ni al final).";

export function normalizeUsername(raw: string): string {
  return raw.trim().toLowerCase();
}

export function looksLikeValidUsername(raw: string): boolean {
  const value = normalizeUsername(raw);
  return (
    value.length >= USERNAME_MIN &&
    value.length <= USERNAME_MAX &&
    PATTERN.test(value)
  );
}
