"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import {
  curriculumHref,
  type ElectiveProposal,
  ProposalStatusBadge,
} from "@/components/electives/proposal-status";
import { buttonVariants } from "@/components/ui/button";
import { Pagination } from "@/components/ui/pagination";
import {
  Skeleton,
  SkeletonCard,
  SkeletonRegion,
} from "@/components/ui/skeleton";
import { usePagination } from "@/components/ui/use-pagination";
import { apiErrorMessage } from "@/lib/api/academic";
import { api } from "@/lib/api/client";
import { cn } from "@/lib/utils";

type Status = ElectiveProposal["status"];
const TABS: { value: Status; label: string }[] = [
  { value: "pending", label: "Pendientes" },
  { value: "accepted", label: "Aceptadas" },
  { value: "rejected", label: "Rechazadas" },
];

const dateFormat = new Intl.DateTimeFormat("es-PE", { dateStyle: "medium" });

export function ProposalReview() {
  const [status, setStatus] = useState<Status>("pending");
  const [items, setItems] = useState<ElectiveProposal[] | null>(null);
  const [failed, setFailed] = useState(false);
  const paging = usePagination(items ?? [], 10, "proposal-list", status);

  const load = useCallback(async (which: Status) => {
    setItems(null);
    setFailed(false);
    const { data } = await api.GET("/api/admin/academic/elective-proposals", {
      params: { query: { status: which } },
    });
    if (data) setItems(data);
    else setFailed(true);
  }, []);

  useEffect(() => {
    load(status);
  }, [load, status]);

  return (
    <div className="flex flex-col gap-4">
      <div role="tablist" aria-label="Estado" className="flex flex-wrap gap-2">
        {TABS.map((t) => (
          <button
            key={t.value}
            type="button"
            role="tab"
            aria-selected={status === t.value}
            onClick={() => setStatus(t.value)}
            className={buttonVariants({
              variant: status === t.value ? "default" : "outline",
            })}
          >
            {t.label}
          </button>
        ))}
      </div>
      {failed && (
        <p role="alert" className="text-sm text-destructive">
          No pudimos cargar las propuestas.
        </p>
      )}
      {!items && !failed && (
        <SkeletonRegion label="Cargando las propuestas" className="gap-3">
          <SkeletonCard className="flex flex-col gap-2 rounded-lg p-4">
            <div className="flex justify-between gap-2">
              <Skeleton className="h-5 w-1/2" />
              <Skeleton className="h-5 w-20" />
            </div>
            <Skeleton className="h-4 w-1/3" />
            <Skeleton className="h-4 w-4/5" />
            <Skeleton className="h-4 w-1/2" />
            {status === "pending" && (
              <div className="mt-3 flex gap-2">
                <Skeleton className="h-11 w-24" />
                <Skeleton className="h-11 w-24" />
              </div>
            )}
          </SkeletonCard>
        </SkeletonRegion>
      )}
      {items?.length === 0 && (
        <p className="text-sm text-muted-foreground">
          {status === "pending"
            ? "No hay propuestas por revisar."
            : "No hay propuestas en este estado."}
        </p>
      )}
      <ul
        id="proposal-list"
        tabIndex={-1}
        className="flex flex-col gap-3 scroll-mt-20 focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        {paging.visibleItems.map((p) => (
          <li key={p.id}>
            <ProposalCard proposal={p} onReviewed={() => load(status)} />
          </li>
        ))}
      </ul>
      <Pagination
        label="propuestas"
        page={paging.page}
        total={items?.length ?? 0}
        pageSize={10}
        onPageChange={paging.setPage}
      />
    </div>
  );
}

function ProposalCard({
  proposal: p,
  onReviewed,
}: {
  proposal: ElectiveProposal;
  onReviewed: () => void;
}) {
  const [rejecting, setRejecting] = useState(false);
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function accept() {
    setBusy(true);
    setError("");
    const { error: failure } = await api.POST(
      "/api/admin/academic/elective-proposals/{id}/accept",
      { params: { path: { id: p.id } } },
    );
    setBusy(false);
    if (failure)
      return setError(apiErrorMessage(failure, "No se pudo aceptar."));
    onReviewed();
  }

  async function reject(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const { error: failure } = await api.POST(
      "/api/admin/academic/elective-proposals/{id}/reject",
      { params: { path: { id: p.id } }, body: { reason: reason.trim() } },
    );
    setBusy(false);
    if (failure)
      return setError(apiErrorMessage(failure, "No se pudo rechazar."));
    onReviewed();
  }

  return (
    <article className="rounded-lg border bg-card p-4 text-sm">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <h2 className="font-medium">
            {p.course.code ? `${p.course.code} · ` : ""}
            {p.course.name}
          </h2>
          <p className="text-xs text-muted-foreground">
            {p.course.id ? "Curso existente" : "Curso nuevo"} · para «
            {p.group.name}»
          </p>
        </div>
        <ProposalStatusBadge status={p.status} />
      </div>
      <p className="mt-2 text-xs">
        <Link href={curriculumHref(p)} className="underline underline-offset-4">
          {p.curriculum.university.shortName ?? p.curriculum.university.name} ·{" "}
          {p.curriculum.program.name} · {p.curriculum.name}
        </Link>
        {" · "}
        <Link
          href={`/admin/mallas/${p.curriculum.id}`}
          className="underline underline-offset-4"
        >
          Editar malla
        </Link>
      </p>
      <p className="mt-1 text-xs text-muted-foreground">
        {p.proposer
          ? `Propuesta por ${p.proposer.name}${p.proposer.username ? ` (@${p.proposer.username})` : ""}`
          : "Cuenta eliminada"}{" "}
        · {dateFormat.format(new Date(p.createdAt))}
      </p>
      {p.note && (
        <p className="mt-2 rounded-md bg-muted px-2 py-1 text-xs">{p.note}</p>
      )}
      {p.status === "rejected" && p.reviewNote && (
        <p className="mt-2 rounded-md border-l-2 border-destructive bg-destructive/5 px-2 py-1 text-xs">
          <span className="font-medium">Motivo: </span>
          {p.reviewNote}
        </p>
      )}
      {error && (
        <p role="alert" className="mt-2 text-destructive">
          {error}
        </p>
      )}
      {p.status === "pending" && !rejecting && (
        <div className="mt-3 flex flex-wrap gap-2">
          <button
            type="button"
            disabled={busy}
            onClick={accept}
            className={buttonVariants()}
          >
            Aceptar
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => setRejecting(true)}
            className={buttonVariants({ variant: "outline" })}
          >
            Rechazar
          </button>
        </div>
      )}
      {p.status === "pending" && rejecting && (
        <form onSubmit={reject} className="mt-3 flex flex-col gap-2">
          <label className="text-xs">
            Motivo (lo verá quien lo propuso)
            <textarea
              value={reason}
              required
              minLength={3}
              maxLength={500}
              rows={2}
              onChange={(e) => setReason(e.target.value)}
              className="mt-1 w-full rounded-md border bg-background px-3 py-2 text-sm"
            />
          </label>
          <div className="flex flex-wrap gap-2">
            <button
              type="submit"
              disabled={busy}
              className={cn(buttonVariants({ variant: "destructive" }))}
            >
              Rechazar propuesta
            </button>
            <button
              type="button"
              onClick={() => setRejecting(false)}
              className={buttonVariants({ variant: "ghost" })}
            >
              Cancelar
            </button>
          </div>
        </form>
      )}
    </article>
  );
}
