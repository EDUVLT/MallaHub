import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { curriculumHref, KIND_LABEL } from "@/lib/api/academic";
import { serverApi } from "@/lib/api/server";

export const metadata = { title: "Curso · MallaHub" };

export default function CoursePage({ params }: PageProps<"/cursos/[id]">) {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 px-4 py-12">
      <Suspense fallback={<p className="text-muted-foreground">Cargando…</p>}>
        <Course params={params} />
      </Suspense>
    </main>
  );
}

async function Course({ params }: Pick<PageProps<"/cursos/[id]">, "params">) {
  const { id } = await params;
  const api = await serverApi();
  const { data, response } = await api.GET("/api/academic/courses/{id}", {
    params: { path: { id } },
  });
  if (response.status === 404) notFound();
  if (!data) {
    return (
      <p role="alert" className="text-destructive">
        No pudimos cargar el curso. Inténtalo de nuevo más tarde.
      </p>
    );
  }

  return (
    <>
      <div className="flex flex-col gap-1">
        <p className="text-sm text-muted-foreground">
          {data.university.shortName ?? data.university.name}
          {data.code ? ` · ${data.code}` : ""}
        </p>
        <h1 className="text-2xl font-semibold tracking-tight">{data.name}</h1>
        {data.description && (
          <p className="text-muted-foreground">{data.description}</p>
        )}
      </div>

      <section className="flex flex-col gap-3">
        <h2 className="font-semibold">En las mallas</h2>
        {data.appearances.length === 0 && (
          <p className="text-sm text-muted-foreground">
            No aparece en ninguna malla publicada.
          </p>
        )}
        {data.appearances.map((a) => (
          <div
            key={a.curriculum.id}
            className="flex flex-col gap-2 rounded-lg border p-4 text-sm"
          >
            <Link
              href={curriculumHref(
                data.university.slug,
                a.program.slug,
                a.curriculum.slug,
              )}
              className="font-medium underline underline-offset-4"
            >
              {a.program.name} · {a.curriculum.name}
            </Link>
            <p className="text-muted-foreground">
              Ciclo {a.term} · {KIND_LABEL[a.kind]}
              {a.credits != null ? ` · ${a.credits} créditos` : ""}
            </p>
            <p>
              <span className="text-muted-foreground">Requiere: </span>
              {a.prerequisites.length || a.minCredits
                ? [
                    ...a.prerequisites.map((p) => p.name),
                    ...(a.minCredits
                      ? [`${a.minCredits} créditos aprobados`]
                      : []),
                  ].join(", ")
                : "nada registrado"}
            </p>
            <p>
              <span className="text-muted-foreground">Desbloquea: </span>
              {a.unlocks.length
                ? a.unlocks.map((u) => u.name).join(", ")
                : "ningún curso"}
            </p>
          </div>
        ))}
      </section>
    </>
  );
}
