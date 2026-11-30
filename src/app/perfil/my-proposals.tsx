"use client";

import { ListPlus } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import {
  curriculumHref,
  type ElectiveProposal,
  ProposalStatusBadge,
} from "@/components/electives/proposal-status";
import { Pagination } from "@/components/ui/pagination";
import {
  Skeleton,
  SkeletonCard,
  SkeletonRegion,
} from "@/components/ui/skeleton";
import { usePagination } from "@/components/ui/use-pagination";
import { api } from "@/lib/api/client";

/** Cursos electivos que propuse y en qué quedaron. */
export function MyProposals({
  onCount,
}: {
  onCount?: (count: number) => void;
}) {
  const [items, setItems] = useState<ElectiveProposal[] | null>(null);
  const paging = usePagination(items ?? [], 5, "mis-propuestas");

  useEffect(() => {
    api.GET("/api/academic/elective-proposals/mine").then(({ data }) => {
      if (data) {
        setItems(data);
        onCount?.(data.length);
      }
    });
  }, [onCount]);

  if (!items)
    return (
      <SkeletonRegion
        label="Cargando tus propuestas"
        className="gap-3 rounded-lg border bg-card p-4"
      >
        <Skeleton className="h-5 w-48" />
        <SkeletonCard className="flex flex-col gap-1 rounded-lg p-3">
          <div className="flex justify-between gap-2">
            <Skeleton className="h-5 w-1/2" />
            <Skeleton className="h-5 w-20" />
          </div>
          <Skeleton className="h-4 w-3/4" />
        </SkeletonCard>
      </SkeletonRegion>
    );
  return (
    <section
      aria-labelledby="mis-propuestas"
      className="flex flex-col gap-3 rounded-lg border bg-card p-4"
    >
      <h2
        id="mis-propuestas"
        tabIndex={-1}
        className="flex justify-between font-semibold scroll-mt-20 focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        Mis propuestas{" "}
        <span className="text-sm tabular-nums text-muted-foreground">
          {items.length}
        </span>
      </h2>
      {items.length === 0 && (
        <div className="flex flex-col items-center gap-2 rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground">
          <ListPlus aria-hidden className="size-6" />
          <p>Aún no has propuesto cursos electivos.</p>
          <Link
            href="/universidades"
            className="tap inline-flex items-center font-medium text-foreground underline underline-offset-4 focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            Explorar mallas
          </Link>
        </div>
      )}
      <ul className="flex flex-col gap-3">
        {paging.visibleItems.map((p) => (
          <li key={p.id} className="rounded-lg border bg-card p-3 text-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-medium">
                {p.course.code ? `${p.course.code} · ` : ""}
                {p.course.name}
              </p>
              <ProposalStatusBadge status={p.status} />
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              {p.group.name} en{" "}
              <Link
                href={curriculumHref(p)}
                className="underline underline-offset-4"
              >
                {p.curriculum.program.name} · {p.curriculum.name}
              </Link>
            </p>
            {p.status === "rejected" && p.reviewNote && (
              <p className="mt-2 rounded-md border-l-2 border-destructive bg-destructive/5 px-2 py-1 text-xs">
                <span className="font-medium">Motivo: </span>
                {p.reviewNote}
              </p>
            )}
          </li>
        ))}
      </ul>
      <Pagination
        label="mis propuestas"
        page={paging.page}
        total={items.length}
        pageSize={5}
        onPageChange={paging.setPage}
      />
    </section>
  );
}
