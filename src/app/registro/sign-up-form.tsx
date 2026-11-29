"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { type FormEvent, useState } from "react";
import { FormError } from "@/components/auth/auth-card";
import { UsernameField } from "@/components/auth/username-field";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  authErrorMessage,
  EMAIL_DELIVERY_FAILED,
  signUp,
  verifyHref,
} from "@/lib/auth/client";
import { normalizeUsername } from "@/lib/auth/username";

export function SignUpForm() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const [username, setUsername] = useState("");

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const email = String(data.get("email")).trim().toLowerCase();

    setPending(true);
    setError("");
    const { error } = await signUp.email({
      name: String(data.get("name")).trim(),
      username: normalizeUsername(username),
      email,
      password: String(data.get("password")),
    });
    setPending(false);

    // La cuenta se crea aunque el correo falle: en /verificar se puede reenviar.
    if (error?.code === EMAIL_DELIVERY_FAILED) {
      router.push(verifyHref(email, true));
      return;
    }
    if (error) {
      setError(authErrorMessage(error));
      return;
    }
    router.push(verifyHref(email));
  }

  return (
    <form onSubmit={onSubmit}>
      <FieldGroup>
        <Field>
          <FieldLabel htmlFor="name">Nombre y apellido</FieldLabel>
          <Input id="name" name="name" autoComplete="name" required />
        </Field>
        <UsernameField value={username} onChange={setUsername} />
        <Field>
          <FieldLabel htmlFor="email">Correo</FieldLabel>
          <Input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="tu.nombre@utec.edu.pe"
            required
          />
        </Field>
        <Field>
          <FieldLabel htmlFor="password">Contraseña</FieldLabel>
          <Input
            id="password"
            name="password"
            type="password"
            autoComplete="new-password"
            minLength={8}
            maxLength={128}
            required
          />
          <FieldDescription>Al menos 8 caracteres.</FieldDescription>
        </Field>
        <FormError message={error} />
        <Button type="submit" disabled={pending}>
          {pending ? "Creando cuenta…" : "Crear cuenta"}
        </Button>
        <p className="text-center text-xs text-muted-foreground text-pretty">
          Al crear tu cuenta aceptas los{" "}
          <Link
            href="/terminos"
            className="underline underline-offset-4 hover:text-foreground"
          >
            Términos de uso
          </Link>{" "}
          y la{" "}
          <Link
            href="/privacidad"
            className="underline underline-offset-4 hover:text-foreground"
          >
            Política de privacidad
          </Link>
          .
        </p>
      </FieldGroup>
    </form>
  );
}
