"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { MallaHubLogo } from "@/components/brand/brand-mark";
import { buttonVariants } from "@/components/ui/button";
import { api } from "@/lib/api/client";
import type { components } from "@/lib/api/schema";
import { useSession } from "@/lib/auth/client";
import { cn } from "@/lib/utils";

export function SiteHeader() {
  const { data: session, isPending } = useSession();
  const [profileRole, setProfileRole] = useState<{
    userId: string;
    role: components["schemas"]["MyProfile"]["role"];
  } | null>(null);
  const userId = session?.user.id;
  const role =
    profileRole && profileRole.userId === userId ? profileRole.role : null;
  useEffect(() => {
    if (!userId) return;
    let active = true;
    api.GET("/api/me").then(({ data }) => {
      if (active && data) setProfileRole({ userId, role: data.role });
    });
    return () => {
      active = false;
    };
  }, [userId]);

  return (
    <header
      style={{ viewTransitionName: "site-header" }}
      className="border-b bg-background"
    >
      <div className="mx-auto flex h-14 w-full max-w-5xl items-center justify-between px-4">
        <Link
          href="/"
          aria-label="MallaHub, inicio"
          className="tap inline-flex items-center"
        >
          <MallaHubLogo />
        </Link>
        <nav className="flex items-center gap-1 sm:gap-2">
          {(role === "editor" || role === "admin") && (
            <Link
              href="/admin"
              className={buttonVariants({
                variant: "ghost",
                size: "sm",
                // `hidden` pierde contra el `inline-flex` del botón; la variante `max-*` sí gana.
                className: "tap max-[449px]:hidden",
              })}
            >
              Catálogo
            </Link>
          )}
          {(role === "moderator" || role === "admin") && (
            <Link
              href="/moderacion"
              className={buttonVariants({
                variant: "ghost",
                size: "sm",
                className: "tap max-sm:hidden",
              })}
            >
              Moderación
            </Link>
          )}
          <Link
            href="/universidades"
            className={buttonVariants({
              variant: "ghost",
              size: "sm",
              className: "tap",
            })}
          >
            Mallas
          </Link>
          {isPending ? null : session ? (
            <Link
              href="/perfil"
              className={buttonVariants({
                variant: "ghost",
                size: "sm",
                className: "tap",
              })}
            >
              {session.user.name}
            </Link>
          ) : (
            <>
              <Link
                href="/ingresar"
                className={buttonVariants({
                  variant: "ghost",
                  size: "sm",
                  className: "tap",
                })}
              >
                Ingresar
              </Link>
              {/* En móvil no cabe; el registro sigue a mano en la portada y en /ingresar. */}
              <Link
                href="/registro"
                className={cn(
                  buttonVariants({ size: "sm", className: "tap" }),
                  "hidden min-[400px]:inline-flex",
                )}
              >
                Crear cuenta
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
