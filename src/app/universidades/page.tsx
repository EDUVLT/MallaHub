import type { Metadata } from "next";
import Link from "next/link";
import { OriginBadge } from "@/components/brand/curriculum-badges";
import { MissingCurriculum } from "@/components/missing-curriculum";
import { LoadingSwap } from "@/components/motion/transitions";
import { SearchForm } from "@/components/search-form";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Pagination, pageFrom } from "@/components/ui/pagination";
import { curriculumHref } from "@/lib/api/academic";
import { serverApi } from "@/lib/api/server";

export const metadata: Metadata = {
  title: "Universidades",
  description:
    "Explora universidades y carreras con mallas curriculares publicadas. Consulta cursos, créditos y prerrequisitos para organizar tu avance académico.",
  alternates: { canonical: "/universidades" },
};

export default function UniversitiesPage({
  searchParams,
}: PageProps<"/universidades">) {
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-6 px-4 py-12">
      <div className="flex flex-col gap-2">
        <p className="eyebrow">Explorar mallas</p>
        <h1 className="text-2xl font-semibold tracking-tight">Universidades</h1>
        <p className="text-muted-foreground">
          Elige una carrera para ver su malla, ciclo por ciclo.
        </p>
      </div>
      <SearchForm />
      <MissingCurriculum />
      <LoadingSwap>
        <UniversityList searchParams={searchParams} />
      </LoadingSwap>
    </main>
  );
}

async function UniversityList({
  searchParams,
}: Pick<PageProps<"/universidades">, "searchParams">) {
  const api = await serverApi();
  const { data, error } = await api.GET("/api/academic/universities");
  if (error || !data) {
    return (
      <p role="alert" className="text-destructive">
        No pudimos cargar las universidades. Inténtalo de nuevo más tarde.
      </p>
    );
  }
  if (data.length === 0) {
    return (
      <p className="text-muted-foreground">Todavía no hay mallas publicadas.</p>
    );
  }
  const query = await searchParams;
  const anchor =
    typeof query.universidad === "string"
      ? data.findIndex((u) => u.slug === query.universidad)
      : -1;
  const page =
    anchor >= 0
      ? Math.floor(anchor / 20) + 1
      : pageFrom(query.pagina, data.length, 20);

  return (
    <section
      aria-label="Listado de universidades"
      id="universidades"
      className="flex flex-col gap-4 scroll-mt-20"
    >
      <div className="grid gap-4 sm:grid-cols-2">
        {data.slice((page - 1) * 20, page * 20).map((u) => (
          <Card key={u.id} id={u.slug} className="scroll-mt-6">
            <CardHeader>
              <CardTitle>
                <Link
                  href={`/universidades/${u.slug}`}
                  className="underline underline-offset-4"
                >
                  {u.shortName ?? u.name}
                </Link>
              </CardTitle>
              <CardDescription>
                {u.shortName ? `${u.name} · ` : ""}
                {u.country.name}
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-3">
              {u.programs.map((p) => (
                <div key={p.id} className="flex flex-col gap-1">
                  <Link
                    href={`/universidades/${u.slug}/${p.slug}`}
                    className="font-medium underline underline-offset-4"
                  >
                    {p.name}
                  </Link>
                  <ul className="flex flex-col gap-1.5 text-sm">
                    {p.curricula.map((c) => (
                      <li
                        key={c.id}
                        className="flex flex-wrap items-center gap-2"
                      >
                        <Link
                          href={curriculumHref(u.slug, p.slug, c.slug)}
                          className="tap inline-flex items-center underline underline-offset-4 hover:text-foreground"
                        >
                          {c.name}
                        </Link>{" "}
                        <OriginBadge origin={c.origin} />
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </CardContent>
          </Card>
        ))}
      </div>
      <Pagination
        label="universidades"
        page={page}
        total={data.length}
        pageSize={20}
        hrefFor={(next) => `/universidades?pagina=${next}#universidades`}
      />
    </section>
  );
}
