"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ResourceCard,
  ResourceStatusBadge,
} from "@/components/resources/resource-card";
import { api } from "@/lib/api/client";
import type { MyResource } from "@/lib/api/resources";

/** Recursos que aporté, con su estado de revisión y el motivo si se rechazaron. */
export function MyContributions() {
  const [items, setItems] = useState<MyResource[] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    api.GET("/api/resources/mine").then(({ data }) => {
      if (data) setItems(data);
      else setFailed(true);
    });
  }, []);

  return (
    <section aria-labelledby="mis-aportes" className="flex flex-col gap-3">
      <h2 id="mis-aportes" className="font-semibold">
        Mis aportes
      </h2>
      {failed && (
        <p role="alert" className="text-sm text-destructive">
          No pudimos cargar tus aportes.
        </p>
      )}
      {!items && !failed && (
        <p className="text-sm text-muted-foreground">Cargando…</p>
      )}
      {items?.length === 0 && (
        <p className="text-sm text-muted-foreground">
          Aún no has aportado recursos. Entra a un curso y usa «Aportar
          recurso».
        </p>
      )}
      <ul className="flex flex-col gap-3">
        {items?.map((r) => (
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
    </section>
  );
}
