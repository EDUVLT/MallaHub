/**
 * Mientras carga la malla: la forma de la página (título, avance y columnas de ciclo) en lugar
 * de un «Cargando…», para que no salte al aparecer el grafo.
 */
export function CurriculumSkeleton() {
  const columns = [5, 5, 4, 4, 4, 3];
  return (
    <output
      aria-label="Cargando la malla"
      className="flex flex-col gap-6 motion-safe:animate-pulse"
    >
      <div className="flex flex-col gap-3">
        <div className="h-3 w-40 rounded bg-muted" />
        <div className="h-7 w-full max-w-md rounded bg-muted" />
        <div className="h-4 w-full max-w-lg rounded bg-muted" />
      </div>
      <div className="h-20 rounded-xl border bg-card" />
      <div className="flex gap-14 overflow-hidden">
        {columns.map((rows, i) => (
          <div
            // biome-ignore lint/suspicious/noArrayIndexKey: columnas fijas de relleno
            key={i}
            className="flex w-40 shrink-0 flex-col gap-3"
          >
            <div className="mx-auto h-4 w-16 rounded bg-muted" />
            {Array.from({ length: rows }, (_, j) => (
              <div
                // biome-ignore lint/suspicious/noArrayIndexKey: tarjetas fijas de relleno
                key={j}
                className="h-18 rounded-lg border bg-card"
              />
            ))}
          </div>
        ))}
      </div>
    </output>
  );
}
