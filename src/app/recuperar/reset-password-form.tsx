"use client";

import { useRouter } from "next/navigation";
import { type FormEvent, useState } from "react";
import { FormError } from "@/components/auth/auth-card";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp";
import { authClient, authErrorMessage } from "@/lib/auth/client";

/** Dos pasos: pedir el código por correo y luego usarlo para fijar una contraseña nueva. */
export function ResetPasswordForm() {
  const router = useRouter();
  const [step, setStep] = useState<"request" | "reset">("request");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function requestCode(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError("");
    const { error } = await authClient.emailOtp.requestPasswordReset({
      email: email.trim().toLowerCase(),
    });
    setPending(false);
    if (error) {
      setError(authErrorMessage(error));
      return;
    }
    // Se avanza siempre, exista o no la cuenta, para no revelar qué correos están registrados.
    setStep("reset");
  }

  async function resetPassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const password = String(new FormData(event.currentTarget).get("password"));
    setPending(true);
    setError("");
    const { error } = await authClient.emailOtp.resetPassword({
      email: email.trim().toLowerCase(),
      otp,
      password,
    });
    setPending(false);
    if (error) {
      setError(authErrorMessage(error));
      return;
    }
    router.push("/ingresar");
  }

  if (step === "request") {
    return (
      <form onSubmit={requestCode}>
        <FieldGroup>
          <Field>
            <FieldLabel htmlFor="email">Correo</FieldLabel>
            <Input
              id="email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </Field>
          <FormError message={error} />
          <Button type="submit" disabled={pending}>
            {pending ? "Enviando…" : "Enviar código"}
          </Button>
        </FieldGroup>
      </form>
    );
  }

  return (
    <form onSubmit={resetPassword}>
      <FieldGroup>
        <p className="text-sm text-muted-foreground">
          Si existe una cuenta con {email}, te llegó un código.
        </p>
        <Field>
          <FieldLabel htmlFor="otp">Código</FieldLabel>
          <InputOTP
            id="otp"
            maxLength={6}
            inputMode="numeric"
            pattern="^[0-9]*$"
            autoComplete="one-time-code"
            value={otp}
            onChange={setOtp}
          >
            <InputOTPGroup>
              {[0, 1, 2, 3, 4, 5].map((i) => (
                <InputOTPSlot key={i} index={i} className="size-10 text-base" />
              ))}
            </InputOTPGroup>
          </InputOTP>
        </Field>
        <Field>
          <FieldLabel htmlFor="password">Nueva contraseña</FieldLabel>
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
        <Button type="submit" disabled={pending || otp.length !== 6}>
          {pending ? "Guardando…" : "Guardar contraseña"}
        </Button>
      </FieldGroup>
    </form>
  );
}
