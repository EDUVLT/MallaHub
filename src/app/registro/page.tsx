import type { Metadata } from "next";
import Link from "next/link";
import { AuthCard } from "@/components/auth/auth-card";
import { SignUpForm } from "./sign-up-form";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
  title: "Crear cuenta",
};

export default function SignUpPage() {
  return (
    <AuthCard
      title="Crear cuenta"
      description="Te enviaremos un código a tu correo para confirmarlo. Si usas tu correo @utec.edu.pe, quedarás como estudiante verificado de UTEC."
      footer={
        <span>
          ¿Ya tienes cuenta?{" "}
          <Link
            className="tap inline-flex items-center underline underline-offset-4"
            href="/ingresar"
          >
            Inicia sesión
          </Link>
        </span>
      }
    >
      <SignUpForm />
    </AuthCard>
  );
}
