"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { type FormEvent, useState } from "react";
import { FormError } from "@/components/auth/auth-card";
import { Button } from "@/components/ui/button";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp";
import { authClient, authErrorMessage } from "@/lib/auth/client";

export function VerifyEmailForm() {
  const router = useRouter();
  const params = useSearchParams();
  const [email, setEmail] = useState(params.get("email") ?? "");
  const [otp, setOtp] = useState("");
  const [error, setError] = useState(
    params.get("envio") === "fallo"
      ? "Tu cuenta está creada, pero no pudimos enviarte el código. Pulsa «Reenviar código»."
      : "",
  );
  const [notice, setNotice] = useState("");
  const [pending, setPending] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError("");
    const { error } = await authClient.emailOtp.verifyEmail({
      email: email.trim().toLowerCase(),
      otp,
    });
    setPending(false);

    if (error) {
      setError(authErrorMessage(error));
      setOtp("");
      return;
    }
    // La cuenta queda activa y con sesión iniciada.
    router.push("/perfil");
    router.refresh();
  }

  async function resend() {
    setError("");
    setNotice("");
    const { error } = await authClient.emailOtp.sendVerificationOtp({
      email: email.trim().toLowerCase(),
      type: "email-verification",
    });
    if (error) setError(authErrorMessage(error));
    else setNotice("Te enviamos un código nuevo.");
  }

  return (
    <form onSubmit={onSubmit}>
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
        <FormError message={error} />
        {notice && (
          <output className="block text-sm text-muted-foreground">
            {notice}
          </output>
        )}
        <Button type="submit" disabled={pending || otp.length !== 6 || !email}>
          {pending ? "Confirmando…" : "Confirmar"}
        </Button>
        <Button
          type="button"
          variant="ghost"
          onClick={resend}
          disabled={!email}
        >
          Reenviar código
        </Button>
      </FieldGroup>
    </form>
  );
}
