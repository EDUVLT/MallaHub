/**
 * Mientras carga la malla: la forma de la página (título, avance y columnas de ciclo) en lugar
 * de un «Cargando…», para que no salte al aparecer el grafo.
 */
import {
  Skeleton,
  SkeletonCard,
  SkeletonRegion,
} from "@/components/ui/skeleton";

export function CurriculumSkeleton() {
  const columns = [5, 5, 4, 4, 4, 3];
  return (
    <SkeletonRegion label="Cargando la malla" className="gap-6">
      <div className="flex flex-col gap-3">
        <Skeleton className="h-3 w-40" />
        <Skeleton className="h-7 w-full max-w-md" />
        <Skeleton className="h-4 w-full max-w-lg" />
      </div>
      <SkeletonCard className="h-20" />
      <div className="flex gap-14 overflow-hidden">
        {columns.map((rows, i) => (
          <div
            // biome-ignore lint/suspicious/noArrayIndexKey: columnas fijas de relleno
            key={i}
            className="flex w-40 shrink-0 flex-col gap-3"
          >
            <Skeleton className="mx-auto h-4 w-16" />
            {Array.from({ length: rows }, (_, j) => (
              <SkeletonCard
                // biome-ignore lint/suspicious/noArrayIndexKey: tarjetas fijas de relleno
                key={j}
                className="h-18 rounded-lg"
              />
            ))}
          </div>
        ))}
      </div>
    </SkeletonRegion>
  );
}
