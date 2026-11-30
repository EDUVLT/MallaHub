"use client";

import { FileText } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ResourceCard,
  ResourceStatusBadge,
} from "@/components/resources/resource-card";
import { Pagination } from "@/components/ui/pagination";
import {
  Skeleton,
  SkeletonCard,
  SkeletonRegion,
} from "@/components/ui/skeleton";
import { usePagination } from "@/components/ui/use-pagination";
import { api } from "@/lib/api/client";
import type { MyResource } from "@/lib/api/resources";

/** Recursos que aporté, con su estado de revisión y el motivo si se rechazaron. */
export function MyContributions({
  onCount,
}: {
  onCount?: (count: number) => void;
}) {
  const [items, setItems] = useState<MyResource[] | null>(null);
  const [failed, setFailed] = useState(false);
  const paging = usePagination(items ?? [], 5, "mis-aportes");

  useEffect(() => {
    api.GET("/api/resources/mine").then(({ data }) => {
      if (data) {
        setItems(data);
        onCount?.(data.length);
      } else setFailed(true);
    });
  }, [onCount]);

  return (
    <section
      aria-labelledby="mis-aportes"
      className="flex flex-col gap-3 rounded-lg border bg-card p-4"
    >
      <h2
        id="mis-aportes"
        tabIndex={-1}
        className="flex justify-between font-semibold scroll-mt-20 focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        Mis aportes{" "}
        <span className="text-sm tabular-nums text-muted-foreground">
          {items?.length ?? "…"}
        </span>
      </h2>
      {failed && (
        <p role="alert" className="text-sm text-destructive">
          No pudimos cargar tus aportes.
        </p>
      )}
      {!items && !failed && (
        <SkeletonRegion label="Cargando tus aportes" className="gap-3">
          <SkeletonCard className="flex flex-col gap-3 rounded-lg p-4 sm:flex-row sm:justify-between">
            <div className="flex flex-1 flex-col gap-1.5">
              <Skeleton className="h-3 w-20" />
              <Skeleton className="h-6 w-2/3" />
              <Skeleton className="h-4 w-1/2" />
              <Skeleton className="h-4 w-3/5" />
              <Skeleton className="h-5 w-24" />
            </div>
            <Skeleton className="h-11 w-28" />
          </SkeletonCard>
        </SkeletonRegion>
      )}
      {items?.length === 0 && (
        <div className="flex flex-col items-center gap-2 rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground">
          <FileText aria-hidden className="size-6" />
          <p>Aún no has aportado recursos.</p>
          <Link
            href="/universidades"
            className="tap inline-flex items-center font-medium text-foreground underline underline-offset-4 focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            Explorar cursos
          </Link>
        </div>
      )}
      <ul className="flex flex-col gap-3">
        {paging.visibleItems.map((r) => (
          <li key={r.id}>
            <ResourceCard
              resource={r}
              badges={<ResourceStatusBadge status={r.status} />}
              meta={
                <>
                  <p className="text-xs">
                    <span className="text-muted-foreground">Curso: </span>
                    <Link
                      href={`/cursos/${r.course.id}#recursos`}
                      className="underline underline-offset-4"
                    >
                      {r.course.code ? `${r.course.code} · ` : ""}
                      {r.course.name}
                    </Link>
                  </p>
                  {(r.status === "rejected" || r.status === "withdrawn") &&
                    r.reviewNote && (
                      <p className="rounded-md border-l-2 border-destructive bg-destructive/5 px-2 py-1 text-xs">
                        <span className="font-medium">Motivo: </span>
                        {r.reviewNote}
                      </p>
                    )}
                </>
              }
            />
          </li>
        ))}
      </ul>
      <Pagination
        label="mis aportes"
        page={paging.page}
        total={items?.length ?? 0}
        pageSize={5}
        onPageChange={paging.setPage}
      />
    </section>
  );
}
