import type { Metadata } from "next";
import Link from "next/link";
import { AuthCard } from "@/components/auth/auth-card";
import { ResetPasswordForm } from "./reset-password-form";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
  title: "Recuperar contraseña",
};

export default function ResetPasswordPage() {
  return (
    <AuthCard
      title="Recuperar contraseña"
      description="Te enviaremos un código a tu correo para crear una nueva contraseña."
      footer={
        <Link
          className="tap inline-flex items-center underline underline-offset-4"
          href="/ingresar"
        >
          Volver a iniciar sesión
        </Link>
      }
    >
      <ResetPasswordForm />
    </AuthCard>
  );
}
