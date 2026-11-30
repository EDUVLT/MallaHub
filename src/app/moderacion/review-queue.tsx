"use client";

import { Check, CircleCheck, Download, Eye, X } from "lucide-react";
import Link from "next/link";
import { type FormEvent, useCallback, useEffect, useState } from "react";
import {
  actionClass,
  ResourceCard,
} from "@/components/resources/resource-card";
import { ResourcePreview } from "@/components/resources/resource-preview";
import { Button } from "@/components/ui/button";
import { Pagination } from "@/components/ui/pagination";
import { usePagination } from "@/components/ui/use-pagination";
import { apiErrorMessage } from "@/lib/api/academic";
import { api } from "@/lib/api/client";
import {
  downloadHref,
  isPreviewable,
  type ReviewItem,
} from "@/lib/api/resources";

/** Cola de recursos pendientes, del más antiguo al más reciente. */
export function ReviewQueue({ onChange }: { onChange?: () => void }) {
  const [items, setItems] = useState<ReviewItem[] | null>(null);
  const [failed, setFailed] = useState(false);
  const paging = usePagination(items ?? [], 10, "review-list");

  const load = useCallback(() => {
    api.GET("/api/moderation/resources").then(({ data }) => {
      if (data) setItems(data);
      else setFailed(true);
    });
  }, []);
  useEffect(load, [load]);

  if (failed) {
    return (
      <p role="alert" className="text-sm text-destructive">
        No pudimos cargar la cola de revisión.
      </p>
    );
  }
  if (!items) return <p className="text-sm text-muted-foreground">Cargando…</p>;
  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center gap-2 rounded-lg border border-dashed p-8 text-center text-sm text-muted-foreground">
        <CircleCheck aria-hidden className="size-6 text-success" />
        <p>No hay recursos pendientes. Todo al día.</p>
      </div>
    );
  }

  return (
    <>
      <p className="text-sm text-muted-foreground" aria-live="polite">
        {items.length === 1 ? "1 pendiente" : `${items.length} pendientes`}
      </p>
      <ul
        id="review-list"
        tabIndex={-1}
        className="flex flex-col gap-4 scroll-mt-20 focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        {paging.visibleItems.map((r) => (
          <li key={r.id}>
            <Reviewable
              item={r}
              onDone={() => {
                setItems((all) => all?.filter((x) => x.id !== r.id) ?? null);
                onChange?.();
              }}
            />
          </li>
        ))}
      </ul>
      <Pagination
        label="recursos pendientes"
        page={paging.page}
        total={items.length}
        pageSize={10}
        onPageChange={paging.setPage}
      />
    </>
  );
}

function Reviewable({
  item: r,
  onDone,
}: {
  item: ReviewItem;
  onDone: () => void;
}) {
  const [rejecting, setRejecting] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  async function approve() {
    setPending(true);
    setError("");
    const { error } = await api.POST("/api/moderation/resources/{id}/approve", {
      params: { path: { id: r.id } },
    });
    setPending(false);
    if (error) setError(apiErrorMessage(error, "No se pudo aprobar."));
    else onDone();
  }

  async function reject(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const note = String(new FormData(event.currentTarget).get("note")).trim();
    setPending(true);
    setError("");
    const { error } = await api.POST("/api/moderation/resources/{id}/reject", {
      params: { path: { id: r.id } },
      body: { note },
    });
    setPending(false);
    if (error) setError(apiErrorMessage(error, "No se pudo rechazar."));
    else onDone();
  }

  return (
    <div className="flex flex-col gap-2">
      <ResourceCard
        resource={r}
        headingLevel="h2"
        actionsClassName="sm:justify-end max-sm:[&>*]:flex-1"
        meta={
          <dl className="mt-1 flex flex-wrap gap-x-2 gap-y-1 text-xs [&_dd:not(:last-child)]:after:ml-2 [&_dd:not(:last-child)]:after:text-muted-foreground [&_dd:not(:last-child)]:after:content-['·']">
            <dt className="text-muted-foreground">Curso</dt>
            <dd>
              <Link
                href={`/cursos/${r.course.id}`}
                className="underline underline-offset-4"
              >
                {r.course.university} ·{" "}
                {r.course.code ? `${r.course.code} ` : ""}
                {r.course.name}
              </Link>
            </dd>
            <dt className="text-muted-foreground">Aporta</dt>
            <dd>
              {r.uploader.name}
              {r.uploader.isVerifiedStudent ? " · estudiante verificado" : ""}
            </dd>
            {r.authorship === "instructor" && (
              <>
                <dt className="text-muted-foreground">Permiso</dt>
                <dd className="rounded-md border-l-2 border-highlight bg-highlight-soft px-2 py-1 text-foreground">
                  {r.permissionEvidence}
                </dd>
              </>
            )}
            {r.source && r.authorship !== "institution" && (
              <>
                <dt className="text-muted-foreground">Fuente</dt>
                <dd className="break-words">{r.source}</dd>
              </>
            )}
          </dl>
        }
        actions={
          <>
            {r.file ? (
              isPreviewable(r.file.contentType) ? (
                <ResourcePreview
                  id={r.id}
                  title={r.title}
                  className={actionClass}
                />
              ) : (
                <a href={downloadHref(r.id)} className={actionClass}>
                  <Download aria-hidden className="size-4" />
                  Descargar
                </a>
              )
            ) : (
              r.url && (
                <a
                  href={r.url}
                  target="_blank"
                  rel="noopener noreferrer nofollow"
                  className={actionClass}
                >
                  <Eye aria-hidden className="size-4" />
                  Ver enlace
                </a>
              )
            )}
            <Button onClick={approve} disabled={pending} className="min-h-11">
              <Check aria-hidden />
              Aprobar
            </Button>
            <Button
              variant="destructive"
              onClick={() => setRejecting((v) => !v)}
              disabled={pending}
              aria-expanded={rejecting}
              className="min-h-11"
            >
              <X aria-hidden />
              Rechazar
            </Button>
          </>
        }
      />
      {rejecting && (
        <form
          onSubmit={reject}
          className="flex flex-col gap-2 rounded-lg border border-dashed p-3"
        >
          <label htmlFor={`note-${r.id}`} className="text-sm font-medium">
            Motivo (lo verá quien lo subió)
          </label>
          <textarea
            id={`note-${r.id}`}
            name="note"
            required
            minLength={5}
            maxLength={1000}
            rows={2}
            // biome-ignore lint/a11y/noAutofocus: el foco sigue a la acción de rechazar
            autoFocus
            placeholder="Ej.: falta la fuente del material o el permiso del docente"
            className="w-full rounded-lg border border-input bg-transparent px-2.5 py-2 text-base outline-none focus-visible:ring-3 focus-visible:ring-ring/50 md:text-sm"
          />
          <div className="flex gap-2">
            <Button type="submit" variant="destructive" disabled={pending}>
              Confirmar rechazo
            </Button>
            <Button
              type="button"
              variant="ghost"
              onClick={() => setRejecting(false)}
            >
              Cancelar
            </Button>
          </div>
        </form>
      )}
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
