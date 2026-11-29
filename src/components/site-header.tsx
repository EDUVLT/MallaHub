"use client";

import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { useSession } from "@/lib/auth/client";

export function SiteHeader() {
  const { data: session, isPending } = useSession();

  return (
    <header className="border-b">
      <div className="mx-auto flex h-14 w-full max-w-5xl items-center justify-between px-4">
        <Link href="/" className="font-semibold tracking-tight">
          MallaHub
        </Link>
        <nav className="flex items-center gap-2">
          <Link
            href="/universidades"
            className={buttonVariants({ variant: "ghost", size: "sm" })}
          >
            Mallas
          </Link>
          {isPending ? null : session ? (
            <Link
              href="/perfil"
              className={buttonVariants({ variant: "ghost", size: "sm" })}
            >
              {session.user.name}
            </Link>
          ) : (
            <>
              <Link
                href="/ingresar"
                className={buttonVariants({ variant: "ghost", size: "sm" })}
              >
                Ingresar
              </Link>
              <Link href="/registro" className={buttonVariants({ size: "sm" })}>
                Crear cuenta
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
