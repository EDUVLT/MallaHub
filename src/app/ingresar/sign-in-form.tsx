"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { type FormEvent, useState } from "react";
import { FormError } from "@/components/auth/auth-card";
import { Button } from "@/components/ui/button";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  authClient,
  authErrorMessage,
  signIn,
  verifyHref,
} from "@/lib/auth/client";

export function SignInForm() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const email = String(data.get("email")).trim().toLowerCase();

    setPending(true);
    setError("");
    const { error } = await signIn.email({
      email,
      password: String(data.get("password")),
    });

    if (error) {
      // Cuenta creada pero sin confirmar: mandamos un código nuevo y llevamos a confirmarlo.
      if (error.code === "EMAIL_NOT_VERIFIED" || error.status === 403) {
        const sent = await authClient.emailOtp.sendVerificationOtp({
          email,
          type: "email-verification",
        });
        router.push(verifyHref(email, Boolean(sent.error)));
        return;
      }
      setPending(false);
      setError(authErrorMessage(error));
      return;
    }
    router.push("/perfil");
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit}>
      <FieldGroup>
        <Field>
          <FieldLabel htmlFor="email">Correo</FieldLabel>
          <Input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
          />
        </Field>
        <Field>
          <div className="flex items-center justify-between">
            <FieldLabel htmlFor="password">Contraseña</FieldLabel>
            <Link
              href="/recuperar"
              className="text-sm text-muted-foreground underline-offset-4 hover:underline"
            >
              ¿La olvidaste?
            </Link>
          </div>
          <Input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
          />
        </Field>
        <FormError message={error} />
        <Button type="submit" disabled={pending}>
          {pending ? "Ingresando…" : "Ingresar"}
        </Button>
      </FieldGroup>
    </form>
  );
}
