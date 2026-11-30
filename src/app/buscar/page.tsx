import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { OriginBadge } from "@/components/brand/curriculum-badges";
import { MissingCurriculum } from "@/components/missing-curriculum";
import { LoadingSwap } from "@/components/motion/transitions";
import { SearchForm } from "@/components/search-form";
import { Pagination, pageFrom } from "@/components/ui/pagination";
import { curriculumHref } from "@/lib/api/academic";
import { serverApi } from "@/lib/api/server";

export const metadata: Metadata = {
  title: "Buscar",
  robots: { index: false, follow: true },
};

export default function SearchPage({ searchParams }: PageProps<"/buscar">) {
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-6 px-4 py-12">
      <div className="flex flex-col gap-2">
        <p className="eyebrow">Explorar mallas</p>
        <h1 className="text-2xl font-semibold tracking-tight">Buscar</h1>
      </div>
      <LoadingSwap>
        <Results searchParams={searchParams} />
      </LoadingSwap>
    </main>
  );
}

const first = (v: string | string[] | undefined) =>
  (Array.isArray(v) ? v[0] : v)?.trim() ?? "";

async function Results({
  searchParams,
}: Pick<PageProps<"/buscar">, "searchParams">) {
  const params = await searchParams;
  const q = first(params.q);
  if (q.length < 2) {
    return (
      <>
        <SearchForm defaultValue={q} />
        <p className="text-muted-foreground">
          Escribe al menos dos letras. No importan las tildes ni las mayúsculas.
        </p>
      </>
    );
  }

  const api = await serverApi();
  const { data, error } = await api.GET("/api/academic/search", {
    params: { query: { q } },
  });
  if (error || !data) {
    return (
      <>
        <SearchForm defaultValue={q} />
        <p role="alert" className="text-destructive">
          No pudimos buscar. Inténtalo de nuevo más tarde.
        </p>
      </>
    );
  }

  const total =
    data.universities.length + data.programs.length + data.courses.length;
  const page = pageFrom(params.pagina, total, 20);
  const start = (page - 1) * 20;
  const end = page * 20;
  const courses = data.courses.slice(start, end);
  const programs = data.programs.slice(
    Math.max(0, start - data.courses.length),
    Math.max(0, end - data.courses.length),
  );
  const universities = data.universities.slice(
    Math.max(0, start - data.courses.length - data.programs.length),
    Math.max(0, end - data.courses.length - data.programs.length),
  );
  return (
    <>
      <SearchForm defaultValue={q} />
      <p
        id="resultados"
        className="scroll-mt-20 text-sm text-muted-foreground"
        aria-live="polite"
      >
        {total === 0
          ? `Sin resultados para «${q}» en mallas publicadas.`
          : `${total} resultado${total === 1 ? "" : "s"} para «${q}».`}
      </p>
      {data.programs.length === 0 && <MissingCurriculum query={q} />}

      {courses.length > 0 && (
        <Group title="Cursos">
          {courses.map((c) => (
            <Item
              key={c.id}
              href={`/cursos/${c.id}`}
              title={c.name}
              meta={[c.code, c.university.shortName ?? c.university.name]}
              mono={c.code}
            />
          ))}
        </Group>
      )}

      {programs.length > 0 && (
        <Group title="Carreras">
          {programs.map((p) => (
            <Item
              key={`${p.university.slug}/${p.slug}`}
              href={curriculumHref(
                p.university.slug,
                p.slug,
                p.curriculum.slug,
              )}
              title={p.name}
              meta={[
                p.university.shortName ?? p.university.name,
                p.curriculum.name,
              ]}
              badge={<OriginBadge origin={p.curriculum.origin} />}
            />
          ))}
        </Group>
      )}

      {universities.length > 0 && (
        <Group title="Universidades">
          {universities.map((u) => (
            <Item
              key={u.slug}
              href={`/universidades?universidad=${encodeURIComponent(u.slug)}#${u.slug}`}
              title={u.shortName ?? u.name}
              meta={[u.shortName ? u.name : null, u.country.name]}
            />
          ))}
        </Group>
      )}
      <Pagination
        label="resultados de búsqueda"
        page={page}
        total={total}
        pageSize={20}
        hrefFor={(next) =>
          `/buscar?q=${encodeURIComponent(q)}&pagina=${next}#resultados`
        }
      />
    </>
  );
}

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-2">
      <h2 className="eyebrow">{title}</h2>
      <ul className="flex flex-col divide-y rounded-lg border bg-card">
        {children}
      </ul>
    </section>
  );
}

function Item({
  href,
  title,
  meta,
  mono,
  badge,
}: {
  href: string;
  title: string;
  meta: (string | null)[];
  mono?: string | null;
  badge?: ReactNode;
}) {
  return (
    <li>
      <Link
        href={href}
        className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 px-4 py-3 transition-colors outline-none hover:bg-muted focus-visible:bg-muted focus-visible:ring-3 focus-visible:ring-ring/60 motion-reduce:transition-none"
      >
        <span className="font-medium">{title}</span>
        <span className="flex items-center gap-2 text-sm text-muted-foreground">
          {meta.filter((m): m is string => !!m && m !== mono).join(" · ")}
          {mono && <span className="font-mono">{mono}</span>}
          {badge}
        </span>
      </Link>
    </li>
  );
}
