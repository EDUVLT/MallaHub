"use client";

import { useEffect, useState } from "react";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { authClient } from "@/lib/auth/client";
import {
  looksLikeValidUsername,
  normalizeUsername,
  USERNAME_HINT,
  USERNAME_MAX,
} from "@/lib/auth/username";

type Availability = "idle" | "checking" | "available" | "taken";

/**
 * Campo de nombre de usuario: valida el formato al escribir y consulta si está libre.
 * `current` es el nombre actual de la cuenta (en el perfil), que cuenta como disponible.
 */
export function UsernameField({
  value,
  onChange,
  current,
}: {
  value: string;
  onChange: (value: string) => void;
  current?: string | null;
}) {
  const [availability, setAvailability] = useState<Availability>("idle");
  const normalized = normalizeUsername(value);
  const valid = looksLikeValidUsername(value);

  useEffect(() => {
    if (!valid || normalized === current) {
      setAvailability("idle");
      return;
    }
    setAvailability("checking");
    const timer = setTimeout(async () => {
      const { data } = await authClient.isUsernameAvailable({
        username: normalized,
      });
      setAvailability(data?.available ? "available" : "taken");
    }, 400);
    return () => clearTimeout(timer);
  }, [normalized, valid, current]);

  const formatError = value !== "" && !valid;
  const invalid = formatError || availability === "taken";

  return (
    <Field data-invalid={invalid || undefined}>
      <FieldLabel htmlFor="username">Nombre de usuario</FieldLabel>
      <div className="relative">
        <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-sm text-muted-foreground">
          @
        </span>
        <Input
          id="username"
          name="username"
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          maxLength={USERNAME_MAX}
          className="pl-7"
          aria-invalid={invalid || undefined}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          required
        />
      </div>
      {formatError ? (
        <FieldError>{USERNAME_HINT}</FieldError>
      ) : availability === "taken" ? (
        <FieldError>Ese nombre de usuario ya está en uso.</FieldError>
      ) : (
        <FieldDescription>
          {availability === "checking"
            ? "Comprobando…"
            : availability === "available"
              ? `@${normalized} está disponible.`
              : "Es público y lo puedes cambiar cuando quieras."}
        </FieldDescription>
      )}
    </Field>
  );
}
