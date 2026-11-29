"use client";

import { emailOTPClient, usernameClient } from "better-auth/client/plugins";
import { createAuthClient } from "better-auth/react";
import { USERNAME_HINT } from "./username";

/**
 * Cliente de Better Auth. Llama a /api/auth/* del mismo dominio; next.config.ts reenvía
 * esas rutas al backend, así que las cookies de sesión son de primera parte.
 */
export const authClient = createAuthClient({
  plugins: [emailOTPClient(), usernameClient()],
});

export const { useSession, signIn, signUp, signOut } = authClient;

/** El backend no pudo enviar el correo con el código (503). */
export const EMAIL_DELIVERY_FAILED = "EMAIL_DELIVERY_FAILED";

/** Ruta de /verificar para un correo; `deliveryFailed` avisa que el código no salió. */
export function verifyHref(email: string, deliveryFailed = false): string {
  const params = new URLSearchParams({ email });
  if (deliveryFailed) params.set("envio", "fallo");
  return `/verificar?${params}`;
}

/** Traduce los códigos de error de Better Auth a mensajes para el usuario. */
export function authErrorMessage(
  error: { code?: string; message?: string; status?: number } | null,
): string {
  if (!error) return "";
  switch (error.code) {
    case "USER_ALREADY_EXISTS":
    case "USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL":
      return "Ya existe una cuenta con ese correo. Inicia sesión o recupera tu contraseña.";
    case "INVALID_EMAIL_OR_PASSWORD":
      return "Correo o contraseña incorrectos.";
    case "INVALID_USERNAME_OR_PASSWORD":
      return "Usuario o contraseña incorrectos.";
    case "USERNAME_REQUIRED":
      return "Elige un nombre de usuario.";
    case "USERNAME_IS_ALREADY_TAKEN":
      return "Ese nombre de usuario ya está en uso. Prueba con otro.";
    case "USERNAME_TOO_SHORT":
    case "USERNAME_TOO_LONG":
    case "INVALID_USERNAME":
      return USERNAME_HINT;
    case "EMAIL_NOT_VERIFIED":
      return "Aún no confirmaste tu correo.";
    case "EMAIL_DELIVERY_FAILED":
      return "No pudimos enviarte el código. Inténtalo de nuevo en unos minutos.";
    case "INVALID_OTP":
      return "El código no es correcto.";
    case "OTP_EXPIRED":
      return "El código venció. Pide uno nuevo.";
    case "TOO_MANY_ATTEMPTS":
      return "Demasiados intentos con ese código. Pide uno nuevo.";
    case "PASSWORD_TOO_SHORT":
      return "La contraseña debe tener al menos 8 caracteres.";
    case "PASSWORD_TOO_LONG":
      return "La contraseña es demasiado larga.";
  }
  if (error.status === 429)
    return "Demasiados intentos. Espera un minuto e inténtalo otra vez.";
  return error.message ?? "Algo salió mal. Inténtalo de nuevo.";
}
