"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { useCanPost } from "./use-can-post";

export const textareaClass =
  "w-full rounded-lg border border-input bg-transparent px-2.5 py-2 text-base outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 md:text-sm dark:bg-input/30";

/**
 * Muestra el formulario solo a quien puede escribir; a los demás, cómo conseguirlo.
 */
export function PostGate({
  action,
  children,
}: {
  /** «responder», «abrir un tema»... */
  action: string;
  children: ReactNode;
}) {
  const access = useCanPost();
  if (access === "loading") {
    return <p className="text-sm text-muted-foreground">Cargando…</p>;
  }
  if (access === "anonymous") {
    return (
      <Notice>
        Para {action} necesitas una cuenta de estudiante verificada.{" "}
        <Link
          href="/ingresar"
          className="font-medium text-foreground underline underline-offset-4"
        >
          Inicia sesión
        </Link>{" "}
        o{" "}
        <Link
          href="/registro"
          className="font-medium text-foreground underline underline-offset-4"
        >
          crea una cuenta
        </Link>{" "}
        con tu correo institucional.
      </Notice>
    );
  }
  if (access === "not-allowed") {
    return (
      <Notice>
        Solo los estudiantes verificados pueden {action}. Para verificarte, crea
        una cuenta con tu correo institucional (por ahora, @utec.edu.pe).
      </Notice>
    );
  }
  return children;
}

function Notice({ children }: { children: ReactNode }) {
  return (
    <p className="rounded-lg border border-dashed p-5 text-sm text-muted-foreground text-pretty">
      {children}
    </p>
  );
}
