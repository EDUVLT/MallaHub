"use client";

import { Check, ChevronDown, PencilLine, Plus } from "lucide-react";
import Link from "next/link";
import {
  type ReactNode,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { OriginBadge, StatusBadge } from "@/components/brand/curriculum-badges";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Pagination } from "@/components/ui/pagination";
import {
  Skeleton,
  SkeletonCard,
  SkeletonRegion,
} from "@/components/ui/skeleton";
import { usePagination } from "@/components/ui/use-pagination";
import { apiErrorMessage, type UniversityList } from "@/lib/api/academic";
import { api } from "@/lib/api/client";
import { numberOrNull, selectClass, textOrNull } from "./admin-gate";
import { Labeled, QuickForm } from "./quick-form";

const FAILED = "No se pudo guardar. Inténtalo de nuevo.";

function plural(n: number, one: string, many: string) {
  return `${n} ${n === 1 ? one : many}`;
}

/** «4 carreras · 5 mallas» y, solo si hay, cuántas siguen en borrador. */
function UniversityCounts({
  programs,
}: {
  programs: { curricula: { status: string }[] }[];
}) {
  const curricula = programs.reduce((n, p) => n + p.curricula.length, 0);
  const drafts = programs.reduce(
    (n, p) => n + p.curricula.filter((c) => c.status === "draft").length,
    0,
  );
  return (
    <span className="flex shrink-0 flex-col items-end gap-0.5 text-right text-xs text-muted-foreground">
      <span>
        {plural(programs.length, "carrera", "carreras")} ·{" "}
        {plural(curricula, "malla", "mallas")}
      </span>
      {drafts > 0 && (
        <span className="rounded bg-highlight-soft px-1 text-highlight-foreground">
          {drafts} en borrador
        </span>
      )}
    </span>
  );
}

export function Catalog() {
  const [universities, setUniversities] = useState<UniversityList | null>(null);
  const [countries, setCountries] = useState<{ code: string; name: string }[]>(
    [],
  );
  const [query, setQuery] = useState("");
  const filtered = (universities ?? []).filter((u) =>
    `${u.name} ${u.shortName ?? ""}`
      .toLocaleLowerCase()
      .includes(query.trim().toLocaleLowerCase()),
  );
  const paging = usePagination(
    filtered,
    10,
    "catalog-list",
    query.trim().toLocaleLowerCase(),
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
      <SkeletonRegion label="Cargando el catálogo académico" className="gap-3">
        <div className="flex gap-3">
          <Skeleton className="h-11 flex-1" />
          <Skeleton className="h-11 w-44" />
        </div>
        {["uno", "dos", "tres"].map((key) => (
          <SkeletonCard
            key={key}
            className="flex h-20 flex-col gap-2 rounded-lg p-4"
          >
            <Skeleton className="h-5 w-1/2" />
            <Skeleton className="h-4 w-2/3" />
          </SkeletonCard>
        ))}
      </SkeletonRegion>
    );
  }

  return (
    <div
      id="catalog-list"
      tabIndex={-1}
      className="flex flex-col gap-3 scroll-mt-20 focus-visible:ring-3 focus-visible:ring-ring/50"
    >
      <div className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_auto]">
        <Input
          type="search"
          aria-label="Buscar universidades"
          placeholder="Buscar por nombre o siglas"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          className="h-11 flex-1"
        />
        <CollapsibleForm
          label="Nueva universidad"
          variant="outline"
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
          submitLabel="Crear"
        >
          <Labeled label="Nombre" className="min-w-64 flex-1">
            <Input name="name" required className="h-11" />
          </Labeled>
          <Labeled label="Siglas" className="w-28">
            <Input name="shortName" placeholder="UTEC" className="h-11" />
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
            <Input
              name="website"
              type="url"
              placeholder="https://"
              className="h-11"
            />
          </Labeled>
        </CollapsibleForm>
      </div>
      {filtered.length === 0 && (
        <p className="rounded-lg border border-dashed p-8 text-center text-sm text-muted-foreground">
          {query.trim()
            ? `Ninguna universidad coincide con «${query}».`
            : "Todavía no hay universidades en el catálogo."}
        </p>
      )}
      {paging.visibleItems.map((u) => (
        <details
          key={u.id}
          open={query.trim() !== "" && filtered.length === 1}
          className="group rounded-lg border bg-card"
        >
          <summary className="tap flex min-h-20 cursor-pointer list-none items-center gap-3 rounded-lg px-4 py-3 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 [&::-webkit-details-marker]:hidden">
            <ChevronDown
              aria-hidden
              className="size-4 shrink-0 transition-transform group-open:rotate-180"
            />
            <span className="min-w-0 flex-1">
              <h2 className="font-semibold">
                {u.name}
                {u.shortName && (
                  <span className="text-muted-foreground">
                    {" "}
                    · {u.shortName}
                  </span>
                )}
              </h2>
              <span className="block text-xs text-muted-foreground">
                {u.country.name} · /{u.slug}
              </span>
            </span>
            <UniversityCounts programs={u.programs} />
          </summary>
          <div className="flex flex-col gap-4 border-t px-4 py-4">
            {u.programs.map((p) => (
              <div
                key={p.id}
                className="flex flex-col gap-2 border-l-2 border-border pl-3"
              >
                <h3 className="text-sm font-medium">{p.name}</h3>
                <ul className="flex flex-wrap gap-2 text-sm">
                  {p.curricula.map((c) => (
                    <li
                      key={c.id}
                      className="flex flex-wrap items-center gap-2 rounded-lg border px-2 py-1"
                    >
                      <Link
                        href={`/admin/mallas/${c.id}`}
                        className="tap inline-flex items-center gap-1 underline underline-offset-4 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
                      >
                        {c.status === "published" ? (
                          <Check aria-hidden className="size-4 text-success" />
                        ) : (
                          <PencilLine
                            aria-hidden
                            className="size-4 text-muted-foreground"
                          />
                        )}
                        {c.name}
                      </Link>
                      <StatusBadge status={c.status} />
                      <OriginBadge origin={c.origin} />
                    </li>
                  ))}
                </ul>
                <CollapsibleForm
                  label="Agregar malla"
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
                    <Input
                      name="name"
                      required
                      placeholder="Malla 2025"
                      className="h-11"
                    />
                  </Labeled>
                  <Labeled label="Vigente desde" className="w-28">
                    <Input
                      name="validFrom"
                      type="number"
                      placeholder="2025"
                      className="h-11"
                    />
                  </Labeled>
                </CollapsibleForm>
              </div>
            ))}

            <CollapsibleForm
              label="Agregar carrera"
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
                  className="h-11"
                />
              </Labeled>
            </CollapsibleForm>
          </div>
        </details>
      ))}
      <Pagination
        label="universidades del catálogo"
        page={paging.page}
        total={filtered.length}
        pageSize={10}
        onPageChange={paging.setPage}
      />
    </div>
  );
}

function CollapsibleForm({
  label,
  submitLabel,
  onSubmit,
  children,
  variant = "ghost",
}: {
  label: string;
  submitLabel: string;
  onSubmit: (form: FormData) => Promise<string | null>;
  children: ReactNode;
  variant?: "ghost" | "outline";
}) {
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  return (
    <div className={variant === "outline" ? "contents" : "flex flex-col gap-2"}>
      <Button
        ref={trigger}
        variant={variant}
        className="min-h-11 self-start"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
      >
        <Plus aria-hidden className="size-4" />
        {label}
      </Button>
      {open && (
        <div className="rounded-lg border border-dashed bg-muted/30 p-3 sm:col-span-2">
          <QuickForm
            submitLabel={submitLabel}
            onSubmit={onSubmit}
            onSuccess={() => {
              setOpen(false);
              trigger.current?.focus();
            }}
          >
            {children}
          </QuickForm>
        </div>
      )}
    </div>
  );
}
