import { Plus } from "lucide-react";
import Link from "next/link";
import { ResourceCard } from "@/components/resources/resource-card";
import { ResourceVotesProvider } from "@/components/resources/resource-votes";
import { buttonVariants } from "@/components/ui/button";
import { Pagination, pageFrom } from "@/components/ui/pagination";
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
}: {
  courseId: string;
  kind?: string;
  page?: string | string[];
  discussionsPage?: string | string[];
}) {
  const api = await serverApi();
  const filter = isKind(kind) ? kind : undefined;
  // Se piden todos para saber qué tipos existen; el filtro es local (máx. 200 por curso).
  const { data } = await api.GET("/api/resources", {
    params: { query: { courseId } },
  });
  const all = data ?? [];
  const present = KINDS.filter((k) => all.some((r) => r.kind === k));
  const shown = filter ? all.filter((r) => r.kind === filter) : all;
  const currentPage = pageFrom(page, shown.length, 10);
  const discussionQuery =
    typeof discussionsPage === "string" && /^[1-9]\d*$/.test(discussionsPage)
      ? `&debates=${discussionsPage}`
      : "";
  const hrefFor = (next: number) =>
    `/cursos/${courseId}?${filter ? `tipo=${filter}&` : ""}pagina=${next}${discussionQuery}#recursos`;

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
          href={`/cursos/${courseId}/aportar`}
          className={cn(buttonVariants({ variant: "outline" }), "min-h-11")}
        >
          <Plus aria-hidden />
          Aportar recurso
        </Link>
      </div>

      {present.length > 1 && (
        <nav aria-label="Filtrar por tipo" className="flex flex-wrap gap-1.5">
          <FilterChip
            href={`/cursos/${courseId}${discussionQuery ? `?debates=${discussionsPage}` : ""}#recursos`}
            active={!filter}
          >
            Todos · {all.length}
          </FilterChip>
          {present.map((k) => (
            <FilterChip
              key={k}
              href={`/cursos/${courseId}?tipo=${k}${discussionQuery}#recursos`}
              active={filter === k}
            >
              {KIND_LABEL[k]} · {all.filter((r) => r.kind === k).length}
            </FilterChip>
          ))}
        </nav>
      )}

      {!data && (
        <p role="alert" className="text-sm text-destructive">
          No pudimos cargar los recursos. Inténtalo de nuevo más tarde.
        </p>
      )}
      {data && shown.length === 0 && (
        <div className="rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground">
          {filter
            ? `Todavía no hay ${KIND_LABEL[filter].toLowerCase()} en este curso.`
            : "Todavía no hay recursos en este curso. ¿Tienes el sílabo o tus apuntes? Compártelos."}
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
        "inline-flex min-h-9 items-center rounded-full border px-3 text-sm transition-colors",
        active
          ? "border-foreground bg-foreground text-background"
          : "text-muted-foreground hover:bg-muted hover:text-foreground",
      )}
    >
      {children}
    </Link>
  );
}
