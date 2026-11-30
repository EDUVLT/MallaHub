import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthCard } from "@/components/auth/auth-card";
import { VerifyEmailForm } from "./verify-email-form";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
  title: "Confirma tu correo",
};

export default function VerifyEmailPage() {
  return (
    <AuthCard
      title="Confirma tu correo"
      description="Escribe el código de 6 dígitos que te enviamos. Vence en 10 minutos."
    >
      <Suspense>
        <VerifyEmailForm />
      </Suspense>
    </AuthCard>
  );
}
