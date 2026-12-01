import { Plus } from "lucide-react";
import Link from "next/link";
import { ResourceCard } from "@/components/resources/resource-card";
import { ResourceVotesProvider } from "@/components/resources/resource-votes";
import { buttonVariants } from "@/components/ui/button";
import { Pagination, pageFrom } from "@/components/ui/pagination";
import {
  appearanceLabel,
  type CourseAppearance,
} from "@/lib/api/course-curricula";
import { KIND_LABEL, KINDS, type ResourceKind } from "@/lib/api/resources";
import { serverApi } from "@/lib/api/server";
import { cn } from "@/lib/utils";

const isKind = (value: string | undefined): value is ResourceKind =>
  KINDS.includes(value as ResourceKind);

/** Recursos aprobados del curso, con filtro por tipo (enlaces: funciona sin JS). */
export async function CourseResources({
  courseId,
  kind,
  page,
  discussionsPage,
  appearances,
  curriculumId,
}: {
  courseId: string;
  kind?: string;
  page?: string | string[];
  discussionsPage?: string | string[];
  appearances: CourseAppearance[];
  curriculumId?: string;
}) {
  const api = await serverApi();
  const filter = isKind(kind) ? kind : undefined;
  // Se piden todos para saber qué tipos existen; el filtro es local (máx. 200 por curso).
  const { data: allData } = await api.GET("/api/resources", {
    params: { query: { courseId } },
  });
  const { data: selectedData } = curriculumId
    ? await api.GET("/api/resources", {
        params: { query: { courseId, curriculumId } },
      })
    : { data: allData };
  const all = selectedData ?? [];
  const unfiltered = allData ?? [];
  const present = KINDS.filter((k) => unfiltered.some((r) => r.kind === k));
  const shown = filter ? all.filter((r) => r.kind === filter) : all;
  const currentPage = pageFrom(page, shown.length, 10);
  const discussionQuery =
    typeof discussionsPage === "string" && /^[1-9]\d*$/.test(discussionsPage)
      ? `&debates=${discussionsPage}`
      : "";
  const queryHref = (
    type?: ResourceKind,
    curriculum?: string,
    next?: number,
  ) => {
    const query = new URLSearchParams();
    if (type) query.set("tipo", type);
    if (curriculum) query.set("malla", curriculum);
    if (next) query.set("pagina", String(next));
    if (discussionQuery) query.set("debates", String(discussionsPage));
    const suffix = query.size ? `?${query}` : "";
    return `/cursos/${courseId}${suffix}#recursos`;
  };
  const hrefFor = (next: number) => queryHref(filter, curriculumId, next);
  const currentAppearance = appearances.find(
    (a) => a.curriculum.id === curriculumId,
  );

  return (
    <section aria-labelledby="recursos" className="flex flex-col gap-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="flex flex-col gap-1">
          <h2 id="recursos" className="font-semibold">
            Recursos
          </h2>
          <p className="text-sm text-muted-foreground">
            Sílabos, apuntes y material compartido por estudiantes. Cada recurso
            indica su licencia y pasa por revisión antes de publicarse.
          </p>
        </div>
        <Link
          href={`/cursos/${courseId}/aportar${curriculumId ? `?malla=${curriculumId}` : ""}`}
          className={cn(buttonVariants({ variant: "outline" }), "min-h-11")}
        >
          <Plus aria-hidden />
          Aportar recurso
        </Link>
      </div>

      {/* Dos filas con etiqueta visible: la malla (qué versión del curso) va primero y el tipo afina. */}
      {appearances.length >= 2 && (
        <FilterRow label="Malla">
          <FilterChip href={queryHref(filter)} active={!curriculumId}>
            Todas · {unfiltered.length}
          </FilterChip>
          {appearances.map((appearance) => (
            <FilterChip
              key={appearance.curriculum.id}
              href={queryHref(filter, appearance.curriculum.id)}
              active={curriculumId === appearance.curriculum.id}
            >
              {appearanceLabel(appearance, appearances)} ·{" "}
              {
                unfiltered.filter(
                  (r) =>
                    !r.curriculum ||
                    r.curriculum.id === appearance.curriculum.id,
                ).length
              }
            </FilterChip>
          ))}
        </FilterRow>
      )}

      {present.length > 1 && (
        <FilterRow label="Tipo">
          <FilterChip
            href={queryHref(undefined, curriculumId)}
            active={!filter}
          >
            Todos · {all.length}
          </FilterChip>
          {present.map((k) => (
            <FilterChip
              key={k}
              href={queryHref(k, curriculumId)}
              active={filter === k}
            >
              {KIND_LABEL[k]} · {all.filter((r) => r.kind === k).length}
            </FilterChip>
          ))}
        </FilterRow>
      )}

      {!selectedData && (
        <p role="alert" className="text-sm text-destructive">
          No pudimos cargar los recursos. Inténtalo de nuevo más tarde.
        </p>
      )}
      {selectedData && shown.length === 0 && (
        <div className="rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground">
          <p>
            {currentAppearance
              ? `No hay material para ${appearanceLabel(currentAppearance, appearances)} todavía.`
              : filter
                ? `Todavía no hay ${KIND_LABEL[filter].toLowerCase()} en este curso.`
                : "Todavía no hay recursos en este curso. ¿Tienes el sílabo o tus apuntes? Compártelos."}
          </p>
          <p className="mt-2">
            {currentAppearance && (
              <>
                <Link
                  href={queryHref()}
                  className="underline underline-offset-4"
                >
                  Ver todo el material
                </Link>{" "}
                o{" "}
              </>
            )}
            <Link
              href={`/cursos/${courseId}/aportar${curriculumId ? `?malla=${curriculumId}` : ""}`}
              className="underline underline-offset-4"
            >
              aporta el primero
            </Link>
            .
          </p>
        </div>
      )}
      <ResourceVotesProvider courseId={courseId}>
        <ul className="flex flex-col gap-3">
          {shown.slice((currentPage - 1) * 10, currentPage * 10).map((r) => (
            <li key={r.id} className="reveal">
              <ResourceCard resource={r} reportable />
            </li>
          ))}
        </ul>
      </ResourceVotesProvider>
      <Pagination
        label="recursos"
        page={currentPage}
        total={shown.length}
        pageSize={10}
        hrefFor={hrefFor}
      />
    </section>
  );
}

/** Fila de filtros con etiqueta visible; en móvil la etiqueta va arriba y los chips se envuelven. */
function FilterRow({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5 sm:flex-row sm:items-baseline sm:gap-3">
      <span
        aria-hidden
        className="w-12 shrink-0 text-xs font-medium tracking-wide text-muted-foreground uppercase"
      >
        {label}
      </span>
      <nav
        aria-label={`Filtrar por ${label.toLowerCase()}`}
        className="flex flex-wrap gap-1.5"
      >
        {children}
      </nav>
    </div>
  );
}

function FilterChip({
  href,
  active,
  children,
}: {
  href: string;
  active: boolean;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      scroll={false}
      aria-current={active ? "true" : undefined}
      className={cn(
        "tap inline-flex min-h-11 items-center rounded-full border px-3 text-sm transition-colors focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
        active
          ? "border-foreground bg-foreground text-background"
          : "text-muted-foreground hover:bg-muted hover:text-foreground",
      )}
    >
      {children}
    </Link>
  );
}
