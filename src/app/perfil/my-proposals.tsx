"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  curriculumHref,
  type ElectiveProposal,
  ProposalStatusBadge,
} from "@/components/electives/proposal-status";
import {
  Skeleton,
  SkeletonCard,
  SkeletonRegion,
} from "@/components/ui/skeleton";
import { api } from "@/lib/api/client";

/** Cursos electivos que propuse y en qué quedaron. Oculto si nunca propuse uno. */
export function MyProposals() {
  const [items, setItems] = useState<ElectiveProposal[] | null>(null);

  useEffect(() => {
    api.GET("/api/academic/elective-proposals/mine").then(({ data }) => {
      if (data) setItems(data);
    });
  }, []);

  if (!items)
    return (
      <SkeletonRegion label="Cargando tus propuestas" className="gap-3">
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
  if (items.length === 0) return null;

  return (
    <section aria-labelledby="mis-propuestas" className="flex flex-col gap-3">
      <h2 id="mis-propuestas" className="font-semibold">
        Mis propuestas de electivos
      </h2>
      <ul className="flex flex-col gap-3">
        {items.map((p) => (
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
    </section>
  );
}
