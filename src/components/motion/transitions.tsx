import { type ReactNode, Suspense, ViewTransition } from "react";

/**
 * Transición entre páginas: el contenido saliente se va rápido y el entrante sube con calma
 * (ver `page-enter` / `page-exit` en globals.css). El encabezado y el pie no se mueven: son
 * el ancla visual. Se activa solo en navegaciones; si el navegador no soporta View
 * Transitions o el usuario pide menos movimiento, la página cambia sin animar.
 */
export function PageTransition({ children }: { children: ReactNode }) {
  return (
    <ViewTransition enter="page-enter" exit="page-exit" default="none">
      {children}
    </ViewTransition>
  );
}

/**
 * `Suspense` con relevo animado: el aviso de carga baja y se desvanece, y el contenido
 * llega subiendo. Usar en lugar de `Suspense` para contenido principal de una página.
 */
export function LoadingSwap({
  fallback = <p className="text-muted-foreground">Cargando…</p>,
  children,
}: {
  fallback?: ReactNode;
  children: ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <ViewTransition exit="slide-down" default="none">
          {fallback}
        </ViewTransition>
      }
    >
      <ViewTransition enter="slide-up" default="none">
        {children}
      </ViewTransition>
    </Suspense>
  );
}
