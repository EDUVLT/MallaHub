"use client";

import { CircleCheck, RotateCcw } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Pagination } from "@/components/ui/pagination";
import { usePagination } from "@/components/ui/use-pagination";
import { apiErrorMessage } from "@/lib/api/academic";
import { api } from "@/lib/api/client";
import {
  ACTION_LABEL,
  formatDate,
  type HistoryEntry,
  TARGET_LABEL,
} from "@/lib/api/moderation";

/**
 * Últimas decisiones de moderación. Un recurso cuya última decisión fue retirarlo se puede
 * restaurar desde aquí.
 */
export function History({ onChange }: { onChange: () => void }) {
  const [items, setItems] = useState<HistoryEntry[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [error, setError] = useState("");
  const paging = usePagination(items ?? [], 10, "history-list");

  const load = useCallback(() => {
    api.GET("/api/moderation/history").then(({ data }) => {
      if (data) setItems(data);
      else setFailed(true);
    });
  }, []);
  useEffect(load, [load]);

  async function restore(id: string) {
    setError("");
    const { error } = await api.POST("/api/moderation/resources/{id}/restore", {
      params: { path: { id } },
    });
    if (error) setError(apiErrorMessage(error, "No se pudo restaurar."));
    load();
    onChange();
  }

  if (failed) {
    return (
      <p role="alert" className="text-sm text-destructive">
        No pudimos cargar el historial.
      </p>
    );
  }
  if (!items) return <p className="text-sm text-muted-foreground">Cargando…</p>;
  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center gap-2 rounded-lg border border-dashed p-8 text-center text-sm text-muted-foreground">
        <CircleCheck aria-hidden className="size-6 text-success" />
        <p>Todavía no hay decisiones registradas.</p>
      </div>
    );
  }

  // La lista viene de la más reciente a la más antigua: la primera decisión sobre un
  // recurso es su estado actual. Solo se ofrece restaurar si sigue retirado.
  const restorable = new Set<string>();
  const seen = new Set<string>();
  for (const e of items) {
    if (!e.action.startsWith("resource.") || seen.has(e.target.id)) continue;
    seen.add(e.target.id);
    if (e.action === "resource.withdrawn") restorable.add(e.id);
  }

  return (
    <>
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
      <ol
        id="history-list"
        tabIndex={-1}
        className="flex flex-col divide-y rounded-lg border bg-card scroll-mt-20 focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        {paging.visibleItems.map((e) => (
          <li
            key={e.id}
            className="flex flex-col gap-1 p-3 text-sm sm:flex-row sm:items-start sm:justify-between sm:gap-4"
          >
            <div className="flex min-w-0 flex-col gap-0.5">
              <p className="text-pretty">
                <span className="font-medium">{e.actor}</span>{" "}
                {ACTION_LABEL[e.action].toLowerCase()}{" "}
                <span className="text-muted-foreground">
                  {TARGET_LABEL[e.target.type].toLowerCase()}
                </span>{" "}
                «{e.target.label}»
              </p>
              {e.note && (
                <p className="text-xs text-muted-foreground">{e.note}</p>
              )}
              {e.curriculum && (
                <p className="text-xs text-muted-foreground">
                  Malla {e.curriculum.name.replace(/^malla\s+/i, "")}
                </p>
              )}
              <time dateTime={e.at} className="text-xs text-muted-foreground">
                {formatDate(e.at)}
              </time>
            </div>
            {restorable.has(e.id) && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => restore(e.target.id)}
                className="min-h-11 shrink-0 self-start"
              >
                <RotateCcw aria-hidden />
                Restaurar
                <span className="sr-only"> {e.target.label}</span>
              </Button>
            )}
          </li>
        ))}
      </ol>
      <Pagination
        label="historial"
        page={paging.page}
        total={items.length}
        pageSize={10}
        onPageChange={paging.setPage}
      />
    </>
  );
}
