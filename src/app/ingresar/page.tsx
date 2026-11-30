import type { Metadata } from "next";
import Link from "next/link";
import { AuthCard } from "@/components/auth/auth-card";
import { SignInForm } from "./sign-in-form";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
  title: "Iniciar sesión",
};

export default function SignInPage() {
  return (
    <AuthCard
      title="Iniciar sesión"
      footer={
        <span>
          ¿No tienes cuenta?{" "}
          <Link
            className="tap inline-flex items-center underline underline-offset-4"
            href="/registro"
          >
            Regístrate
          </Link>
        </span>
      }
    >
      <SignInForm />
    </AuthCard>
  );
}
