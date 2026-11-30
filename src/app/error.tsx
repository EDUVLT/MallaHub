"use client"; // Los límites de error son componentes de cliente.

import Link from "next/link";
import { useEffect } from "react";
import { Button, buttonVariants } from "@/components/ui/button";

/**
 * Error inesperado en una página (la API no responde, un fallo del servidor…). El avance del
 * planificador vive en el navegador, así que no se pierde: se dice explícitamente.
 */
export default function ErrorPage({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-6 px-4 py-16">
      <div className="flex flex-col gap-2">
        <p className="eyebrow">Algo salió mal</p>
        <h1 className="text-3xl font-semibold tracking-tight">
          Algo falló de nuestro lado
        </h1>
        <p className="text-muted-foreground">
          No es culpa tuya. Vuelve a intentarlo en unos segundos; si sigue
          fallando, puede que el servicio esté en mantenimiento.
        </p>
        <p className="text-muted-foreground">
          Tu avance guardado en este dispositivo está a salvo.
        </p>
      </div>
      <div className="flex flex-wrap gap-3">
        <Button onClick={() => retry()}>Reintentar</Button>
        <Link href="/" className={buttonVariants({ variant: "ghost" })}>
          Ir al inicio
        </Link>
      </div>
    </main>
  );
}
