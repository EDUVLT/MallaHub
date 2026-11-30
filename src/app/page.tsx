import Link from "next/link";
import { Suspense } from "react";
import { OriginBadge } from "@/components/brand/curriculum-badges";
import { MissingCurriculum } from "@/components/missing-curriculum";
import { LoadingSwap } from "@/components/motion/transitions";
import { SearchForm } from "@/components/search-form";
import { SkeletonCard, SkeletonRegion } from "@/components/ui/skeleton";
import { curriculumHref } from "@/lib/api/academic";
import { serverApi } from "@/lib/api/server";
import { AccountDeletedNotice } from "./account-deleted-notice";
import { GraphPreview } from "./graph-preview";

export default function Home() {
  return (
    <main className="mx-auto grid w-full max-w-5xl flex-1 content-center gap-x-16 gap-y-10 px-4 py-16 md:grid-cols-[minmax(0,1fr)_auto] md:py-24">
      <div className="flex flex-col gap-6">
        <Suspense>
          <AccountDeletedNotice />
        </Suspense>
        <div className="flex flex-col gap-3">
          <h1 className="text-4xl leading-tight font-semibold tracking-tight text-balance sm:text-5xl">
            Tu carrera,{" "}
            <mark className="highlight bg-transparent text-inherit">
              ciclo por ciclo
            </mark>
            .
          </h1>
          <p className="text-lg text-muted-foreground">
            Busca tu universidad, carrera o un curso.
          </p>
        </div>
        <SearchForm />
        <section aria-labelledby="mallas" className="flex flex-col gap-2">
          <h2 id="mallas" className="eyebrow">
            Mallas publicadas
          </h2>
          <LoadingSwap fallback={<ListSkeleton />}>
            <PublishedCurricula />
          </LoadingSwap>
        </section>
      </div>
      <GraphPreview />
    </main>
  );
}

async function PublishedCurricula() {
  const api = await serverApi();
  const { data, error } = await api.GET("/api/academic/universities");
  const rows = (data ?? []).flatMap((u) =>
    u.programs.flatMap((p) =>
      p.curricula.map((c) => ({
        id: c.id,
        href: curriculumHref(u.slug, p.slug, c.slug),
        program: p.name,
        university: u.shortName ?? u.name,
        name: c.name,
        origin: c.origin,
      })),
    ),
  );

  return (
    <div className="flex flex-col divide-y rounded-xl border bg-card">
      {error ? (
        <p role="alert" className="px-4 py-3 text-sm text-destructive">
          No pudimos cargar las mallas. Inténtalo de nuevo más tarde.
        </p>
      ) : rows.length === 0 ? (
        <p className="px-4 py-3 text-sm text-muted-foreground">
          Todavía no hay mallas publicadas.
        </p>
      ) : (
        <ul className="flex flex-col divide-y">
          {rows.map((r) => (
            <li key={r.id}>
              <Link
                href={r.href}
                className="flex min-h-14 items-center justify-between gap-3 px-4 py-3 transition-colors hover:bg-muted/60 focus-visible:bg-muted/60 focus-visible:outline-none"
              >
                <span className="min-w-0">
                  <span className="font-medium">{r.program}</span>
                  <span className="text-muted-foreground">
                    {" "}
                    · {r.university} · {r.name}
                  </span>
                </span>
                <span className="shrink-0">
                  <OriginBadge origin={r.origin} />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
      <MissingCurriculum className="px-4 py-2" />
    </div>
  );
}

function ListSkeleton() {
  return (
    <SkeletonRegion label="Cargando mallas">
      <SkeletonCard className="h-28" />
    </SkeletonRegion>
  );
}
