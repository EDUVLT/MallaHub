"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { OriginBadge, StatusBadge } from "@/components/brand/curriculum-badges";
import { Input } from "@/components/ui/input";
import {
  Skeleton,
  SkeletonCard,
  SkeletonRegion,
} from "@/components/ui/skeleton";
import { apiErrorMessage, type UniversityList } from "@/lib/api/academic";
import { api } from "@/lib/api/client";
import { numberOrNull, selectClass, textOrNull } from "./admin-gate";
import { Labeled, QuickForm } from "./quick-form";

const FAILED = "No se pudo guardar. Inténtalo de nuevo.";

export function Catalog() {
  const [universities, setUniversities] = useState<UniversityList | null>(null);
  const [countries, setCountries] = useState<{ code: string; name: string }[]>(
    [],
  );

  const reload = useCallback(async () => {
    const { data } = await api.GET("/api/admin/academic/universities");
    setUniversities(data ?? []);
  }, []);

  useEffect(() => {
    reload();
    api
      .GET("/api/admin/academic/countries")
      .then(({ data }) => setCountries(data ?? []));
  }, [reload]);

  if (!universities) {
    return (
      <SkeletonRegion label="Cargando el catálogo académico" className="gap-8">
        <SkeletonCard className="flex flex-col gap-4 rounded-lg p-4">
          <div className="space-y-1">
            <Skeleton className="h-5 w-52" />
            <Skeleton className="h-4 w-32" />
          </div>
          <div className="flex flex-col gap-2 border-l-2 pl-3">
            <Skeleton className="h-5 w-44" />
            <Skeleton className="h-5 w-64" />
            <Skeleton className="h-11 w-full max-w-sm" />
          </div>
          <Skeleton className="h-11 w-full max-w-sm" />
        </SkeletonCard>
        <SkeletonCard className="flex flex-col gap-3 rounded-lg border-dashed p-4">
          <Skeleton className="h-5 w-40" />
          <div className="flex flex-wrap gap-3">
            <Skeleton className="h-11 w-64" />
            <Skeleton className="h-11 w-28" />
            <Skeleton className="h-11 w-48" />
          </div>
        </SkeletonCard>
      </SkeletonRegion>
    );
  }

  return (
    <div className="flex flex-col gap-8">
      {universities.map((u) => (
        <section
          key={u.id}
          className="flex flex-col gap-4 rounded-lg border p-4"
        >
          <div>
            <h2 className="font-semibold">
              {u.name}
              {u.shortName && (
                <span className="text-muted-foreground"> · {u.shortName}</span>
              )}
            </h2>
            <p className="text-xs text-muted-foreground">
              {u.country.name} · /{u.slug}
            </p>
          </div>

          {u.programs.map((p) => (
            <div key={p.id} className="flex flex-col gap-2 border-l-2 pl-3">
              <h3 className="text-sm font-medium">{p.name}</h3>
              <ul className="flex flex-col gap-1 text-sm">
                {p.curricula.map((c) => (
                  <li key={c.id} className="flex items-center gap-2">
                    <Link
                      href={`/admin/mallas/${c.id}`}
                      className="underline underline-offset-4"
                    >
                      {c.name}
                    </Link>
                    <StatusBadge status={c.status} />
                    <OriginBadge origin={c.origin} />
                  </li>
                ))}
              </ul>
              <QuickForm
                submitLabel="Nueva malla"
                onSubmit={async (form) => {
                  const { error } = await api.POST(
                    "/api/admin/academic/programs/{id}/curricula",
                    {
                      params: { path: { id: p.id } },
                      body: {
                        name: String(form.get("name")),
                        validFrom: numberOrNull(form.get("validFrom")),
                      },
                    },
                  );
                  if (error) return apiErrorMessage(error, FAILED);
                  await reload();
                  return null;
                }}
              >
                <Labeled label="Nombre">
                  <Input name="name" required placeholder="Malla 2025" />
                </Labeled>
                <Labeled label="Vigente desde" className="w-28">
                  <Input name="validFrom" type="number" placeholder="2025" />
                </Labeled>
              </QuickForm>
            </div>
          ))}

          <QuickForm
            submitLabel="Agregar carrera"
            onSubmit={async (form) => {
              const { error } = await api.POST(
                "/api/admin/academic/universities/{id}/programs",
                {
                  params: { path: { id: u.id } },
                  body: { name: String(form.get("name")) },
                },
              );
              if (error) return apiErrorMessage(error, FAILED);
              await reload();
              return null;
            }}
          >
            <Labeled label="Nueva carrera">
              <Input
                name="name"
                required
                placeholder="Ingeniería de Software"
              />
            </Labeled>
          </QuickForm>
        </section>
      ))}

      <section className="flex flex-col gap-3 rounded-lg border border-dashed p-4">
        <h2 className="font-semibold">Nueva universidad</h2>
        <QuickForm
          submitLabel="Crear"
          onSubmit={async (form) => {
            const { error } = await api.POST(
              "/api/admin/academic/universities",
              {
                body: {
                  name: String(form.get("name")),
                  shortName: textOrNull(form.get("shortName")),
                  countryCode: String(form.get("countryCode")),
                  website: textOrNull(form.get("website")),
                },
              },
            );
            if (error) return apiErrorMessage(error, FAILED);
            await reload();
            return null;
          }}
        >
          <Labeled label="Nombre" className="min-w-64 flex-1">
            <Input name="name" required />
          </Labeled>
          <Labeled label="Siglas" className="w-28">
            <Input name="shortName" placeholder="UTEC" />
          </Labeled>
          <Labeled label="País">
            <select name="countryCode" required className={selectClass}>
              {countries.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.name}
                </option>
              ))}
            </select>
          </Labeled>
          <Labeled label="Sitio web" className="min-w-48 flex-1">
            <Input name="website" type="url" placeholder="https://" />
          </Labeled>
        </QuickForm>
      </section>
    </div>
  );
}
