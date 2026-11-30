"use client";

import { CircleCheck, Mail } from "lucide-react";
import Link from "next/link";
import { type FormEvent, useCallback, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Pagination } from "@/components/ui/pagination";
import { usePagination } from "@/components/ui/use-pagination";
import { apiErrorMessage } from "@/lib/api/academic";
import { api } from "@/lib/api/client";
import {
  formatDate,
  isMessage,
  type OpenReport,
  OUTCOME_LABEL,
  REASON_LABEL,
  type ReportOutcome,
  TARGET_LABEL,
} from "@/lib/api/moderation";

/** Reportes abiertos, los más antiguos primero. */
export function ReportQueue({ onChange }: { onChange: () => void }) {
  const [items, setItems] = useState<OpenReport[] | null>(null);
  const [failed, setFailed] = useState(false);
  const paging = usePagination(items ?? [], 10, "report-list");

  const load = useCallback(() => {
    api.GET("/api/moderation/reports").then(({ data }) => {
      if (data) setItems(data);
      else setFailed(true);
    });
  }, []);
  useEffect(load, [load]);

  if (failed) {
    return (
      <p role="alert" className="text-sm text-destructive">
        No pudimos cargar los reportes.
      </p>
    );
  }
  if (!items) return <p className="text-sm text-muted-foreground">Cargando…</p>;
  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center gap-2 rounded-lg border border-dashed p-8 text-center text-sm text-muted-foreground">
        <CircleCheck aria-hidden className="size-6 text-success" />
        <p>No hay reportes abiertos.</p>
      </div>
    );
  }

  return (
    <>
      <ul
        id="report-list"
        tabIndex={-1}
        className="flex flex-col gap-4 scroll-mt-20 focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        {paging.visibleItems.map((r) => (
          <li key={r.id}>
            <ReportItem
              report={r}
              onDone={() => {
                // Resolver uno cierra también los demás sobre lo mismo.
                load();
                onChange();
              }}
            />
          </li>
        ))}
      </ul>
      <Pagination
        label="reportes"
        page={paging.page}
        total={items.length}
        pageSize={10}
        onPageChange={paging.setPage}
      />
    </>
  );
}

function ReportItem({
  report: r,
  onDone,
}: {
  report: OpenReport;
  onDone: () => void;
}) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const message = isMessage(r.target.type);
  const outcomes: ReportOutcome[] =
    r.target.type === "resource"
      ? ["withdrawn", "corrected", "dismissed"]
      : message
        ? ["withdrawn", "dismissed"]
        : ["corrected", "dismissed"];

  async function resolve(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const submitter = (event.nativeEvent as SubmitEvent)
      .submitter as HTMLButtonElement | null;
    const outcome = submitter?.value as ReportOutcome | undefined;
    if (!outcome) return;
    const note = String(new FormData(event.currentTarget).get("note")).trim();
    if (outcome === "withdrawn" && note.length < 5) {
      setError(
        message
          ? "Para retirar, explica el motivo (queda en el historial)."
          : "Para retirar, explica el motivo (lo verá quien lo subió).",
      );
      return;
    }
    setPending(true);
    setError("");
    const { error } = await api.POST("/api/moderation/reports/{id}/resolve", {
      params: { path: { id: r.id } },
      body: { outcome, note: note || null },
    });
    setPending(false);
    if (error) setError(apiErrorMessage(error, "No se pudo resolver."));
    else onDone();
  }

  return (
    <article className="flex flex-col gap-3 rounded-lg border bg-card p-4 text-sm">
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
        <span className="eyebrow text-[0.7rem]">
          {TARGET_LABEL[r.target.type]}
        </span>
        <span className="inline-flex items-center rounded-md border border-highlight px-2 py-0.5 text-xs">
          {REASON_LABEL[r.reason]}
        </span>
        {r.openOnTarget > 1 && (
          <span className="text-xs text-muted-foreground">
            {r.openOnTarget} reportes sobre esto
          </span>
        )}
      </div>
      <h2 className="font-medium text-base">
        <Link href={r.target.path} className="underline underline-offset-4">
          {r.target.label}
        </Link>
      </h2>
      <p className="flex flex-wrap items-center gap-x-2 text-xs text-muted-foreground">
        <span>
          {r.reporter ? `Reportó ${r.reporter}` : "Reporte sin cuenta"} ·{" "}
          {formatDate(r.createdAt)}
        </span>
        {r.contactEmail && (
          <a
            href={`mailto:${r.contactEmail}`}
            className="inline-flex items-center gap-1 underline underline-offset-4"
          >
            <Mail aria-hidden className="size-3.5" />
            {r.contactEmail}
          </a>
        )}
      </p>
      <blockquote className="rounded-md border-l-2 border-highlight bg-highlight-soft px-3 py-2 text-foreground">
        {r.details}
      </blockquote>

      <form onSubmit={resolve} className="flex flex-col gap-2">
        <label htmlFor={`note-${r.id}`} className="sr-only">
          Nota de la resolución
        </label>
        <textarea
          id={`note-${r.id}`}
          name="note"
          maxLength={1000}
          rows={2}
          placeholder={
            r.target.type === "resource"
              ? "Nota (obligatoria para retirar; la verá quien lo subió)"
              : message
                ? "Nota (obligatoria para retirar): por qué se retira"
                : "Nota (opcional): qué se corrigió"
          }
          className="w-full rounded-lg border border-input bg-transparent px-2.5 py-2 text-base outline-none focus-visible:ring-3 focus-visible:ring-ring/50 md:text-sm"
        />
        <div className="flex flex-wrap gap-2 sm:justify-end [&>*]:max-sm:flex-1">
          {outcomes.map((o) => (
            <Button
              key={o}
              type="submit"
              name="outcome"
              value={o}
              disabled={pending}
              variant={
                o === "withdrawn"
                  ? "destructive"
                  : o === "corrected"
                    ? "default"
                    : "outline"
              }
              className="min-h-11"
            >
              {o === "withdrawn"
                ? `${OUTCOME_LABEL[o]} ${message ? "mensaje" : "recurso"}`
                : OUTCOME_LABEL[o]}
            </Button>
          ))}
          {(r.target.type === "course" || r.target.type === "curriculum") && (
            <Link
              href="/admin"
              className="inline-flex min-h-11 items-center px-2 text-sm underline underline-offset-4"
            >
              Corregir en administración
            </Link>
          )}
        </div>
        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}
      </form>
    </article>
  );
}
