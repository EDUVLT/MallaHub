"use client";

import { useRouter } from "next/navigation";
import { type ReactNode, useEffect, useState } from "react";
import {
  Skeleton,
  SkeletonCard,
  SkeletonRegion,
} from "@/components/ui/skeleton";
import { api } from "@/lib/api/client";
import type { components } from "@/lib/api/schema";

type Role = components["schemas"]["MyProfile"]["role"];

/**
 * Muestra el contenido solo a los roles indicados (por defecto, admins). La API valida el
 * rol en cada petición; esto solo evita enseñar formularios que fallarían.
 */
export function AdminGate({
  children,
  roles = ["editor", "admin"],
  hideWhenDenied = false,
}: {
  children: ReactNode;
  roles?: Role[];
  hideWhenDenied?: boolean;
}) {
  const router = useRouter();
  // Clave estable: un array por defecto cambia en cada render y repetiría la petición.
  const allowed = roles.join(",");
  const [state, setState] = useState<"loading" | "admin" | "denied">("loading");

  useEffect(() => {
    api.GET("/api/me").then(({ data, response }) => {
      if (response.status === 401) {
        router.replace("/ingresar");
        return;
      }
      setState(
        data && allowed.split(",").includes(data.role) ? "admin" : "denied",
      );
    });
  }, [router, allowed]);

  if (state === "loading") {
    // Las puertas que envuelven un enlace suelto muestran un botón fantasma; el panel principal
    // de la página ya anuncia la carga.
    if (hideWhenDenied) return <Skeleton className="h-11 w-40 rounded-lg" />;
    return (
      <SkeletonRegion
        label="Cargando el panel de administración"
        className="gap-3"
      >
        <Skeleton className="h-6 w-52" />
        <SkeletonCard className="flex flex-col divide-y rounded-lg">
          {Array.from({ length: 3 }, (_, i) => (
            <div
              // biome-ignore lint/suspicious/noArrayIndexKey: filas fijas de relleno
              key={i}
              className="flex h-14 items-center gap-3 px-4"
            >
              <Skeleton className="h-4 w-1/3" />
              <Skeleton className="h-4 w-1/4" />
            </div>
          ))}
        </SkeletonCard>
      </SkeletonRegion>
    );
  }
  if (state === "denied") {
    if (hideWhenDenied) return null;
    return (
      <p role="alert" className="text-sm text-destructive">
        {roles.includes("moderator")
          ? "Esta sección es solo para moderadores y administradores."
          : roles.includes("editor")
            ? "Esta sección es solo para editores de mallas y administradores."
            : "Esta sección es solo para administradores."}
      </p>
    );
  }
  return children;
}

/** `<select>` nativo con el estilo de `Input`. */
export const selectClass =
  "h-11 rounded-lg border border-input bg-transparent px-2 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 dark:bg-input/30";

/** Convierte el valor de un input numérico en número o null. */
export function numberOrNull(value: FormDataEntryValue | null): number | null {
  if (typeof value !== "string" || value.trim() === "") return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}

/** Texto de un formulario; vacío → null. */
export function textOrNull(value: FormDataEntryValue | null): string | null {
  return typeof value === "string" && value.trim() !== "" ? value.trim() : null;
}
