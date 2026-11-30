"use client";

import { CloudCheck, HardDrive, Map as MapIcon } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Pagination } from "@/components/ui/pagination";
import {
  Skeleton,
  SkeletonCard,
  SkeletonRegion,
} from "@/components/ui/skeleton";
import { usePagination } from "@/components/ui/use-pagination";
import { api } from "@/lib/api/client";
import { countStatus, type MyPlans as SyncedPlans } from "@/lib/planner/plan";
import { listLocalPlans } from "@/lib/planner/storage";

interface Row {
  curriculumId: string;
  label: string;
  path: string;
  completed: number;
  inProgress: number;
  failed: number;
  total: number | null;
  synced: boolean;
}

/**
 * Planes de malla: los sincronizados con la cuenta y los que solo están en este
 * dispositivo (estos no los conoce el servidor; se leen del navegador).
 */
export function MyPlans({ onCount }: { onCount?: (count: number) => void }) {
  const [rows, setRows] = useState<Row[] | null>(null);
  const paging = usePagination(rows ?? [], 5, "mis-planes");

  useEffect(() => {
    api.GET("/api/planner/plans").then(({ data }) => {
      const synced: SyncedPlans = data ?? [];
      const ids = new Set(synced.map((p) => p.curriculumId));
      const local = listLocalPlans()
        .filter((p) => !ids.has(p.curriculumId))
        .map((p) => ({
          curriculumId: p.curriculumId,
          label: p.label,
          path: p.path,
          ...countStatus(p.entries),
          total: null,
          synced: false,
        }));
      const next = [...synced.map((p) => ({ ...p, synced: true })), ...local];
      setRows(next);
      onCount?.(next.length);
    });
  }, [onCount]);

  return (
    <section
      aria-labelledby="mis-planes"
      className="flex flex-col gap-3 rounded-lg border bg-card p-4"
    >
      <h2
        id="mis-planes"
        tabIndex={-1}
        className="flex justify-between font-semibold scroll-mt-20 focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        Mis planes{" "}
        <span className="text-sm tabular-nums text-muted-foreground">
          {rows?.length ?? "…"}
        </span>
      </h2>
      {!rows && (
        <SkeletonRegion label="Cargando tus planes" className="gap-2">
          <SkeletonCard className="flex flex-col gap-1 rounded-lg p-3">
            <Skeleton className="h-5 w-3/5" />
            <Skeleton className="h-4 w-4/5" />
          </SkeletonCard>
          <SkeletonCard className="flex flex-col gap-1 rounded-lg p-3">
            <Skeleton className="h-5 w-1/2" />
            <Skeleton className="h-4 w-2/3" />
          </SkeletonCard>
        </SkeletonRegion>
      )}
      {rows?.length === 0 && (
        <div className="flex flex-col items-center gap-2 rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground">
          <MapIcon aria-hidden className="size-6" />
          <p>Aún no marcas tu avance en ninguna malla.</p>
          <Link
            href="/universidades"
            className="tap inline-flex items-center font-medium text-foreground underline underline-offset-4 focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            Explorar mallas
          </Link>
        </div>
      )}
      <ul className="flex flex-col gap-2">
        {paging.visibleItems.map((r) => (
          <li key={r.curriculumId}>
            <Link
              href={r.path}
              className="tap flex min-h-11 flex-col gap-1 rounded-lg border bg-card p-3 text-sm transition-colors hover:bg-muted/60 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              <span className="font-medium">{r.label}</span>
              <span className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                <span className="tabular-nums">
                  {r.completed}
                  {r.total != null && ` de ${r.total}`}{" "}
                  {r.completed === 1 && r.total == null
                    ? "completado"
                    : "completados"}
                  {r.inProgress > 0 && ` · ${r.inProgress} en curso`}
                  {r.failed > 0 &&
                    ` · ${r.failed} ${r.failed === 1 ? "desaprobado" : "desaprobados"}`}
                </span>
                <span className="inline-flex items-center gap-1">
                  {r.synced ? (
                    <>
                      <CloudCheck aria-hidden className="size-3.5" />
                      Sincronizado
                    </>
                  ) : (
                    <>
                      <HardDrive aria-hidden className="size-3.5" />
                      Solo en este dispositivo
                    </>
                  )}
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <Pagination
        label="mis planes"
        page={paging.page}
        total={rows?.length ?? 0}
        pageSize={5}
        onPageChange={paging.setPage}
      />
    </section>
  );
}
