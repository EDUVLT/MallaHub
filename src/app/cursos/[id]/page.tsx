import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { EnrollmentTip, hasEnrollmentTip } from "@/components/enrollment-tip";
import { ReportButton } from "@/components/moderation/report-button";
import { LoadingSwap } from "@/components/motion/transitions";
import { curriculumHref, KIND_LABEL } from "@/lib/api/academic";
import { serverApi } from "@/lib/api/server";
import { CourseDiscussions } from "./course-discussions";
import { CourseResources } from "./course-resources";

export const metadata = { title: "Curso · MallaHub" };

export default function CoursePage({
  params,
  searchParams,
}: PageProps<"/cursos/[id]">) {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-10 px-4 py-12">
      <LoadingSwap>
        <Course params={params} searchParams={searchParams} />
      </LoadingSwap>
    </main>
  );
}

async function Course({ params, searchParams }: PageProps<"/cursos/[id]">) {
  const [{ id }, query] = await Promise.all([params, searchParams]);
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

  // Se llega desde una malla con ?malla=<id>: volver a ella y mostrarla primero.
  const from =
    typeof query.malla === "string"
      ? data.appearances.find((a) => a.curriculum.id === query.malla)
      : undefined;
  const appearances = from
    ? [from, ...data.appearances.filter((a) => a !== from)]
    : data.appearances;

  return (
    <>
      <div className="flex flex-col gap-1">
        {from && (
          <Link
            href={curriculumHref(
              data.university.slug,
              from.program.slug,
              from.curriculum.slug,
            )}
            className="tap -ml-1 mb-2 inline-flex items-center gap-1.5 self-start rounded-md px-1 text-sm text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft aria-hidden className="size-4" />
            {from.program.name} · {from.curriculum.name}
          </Link>
        )}
        <p className="text-sm text-muted-foreground">
          {data.university.shortName ?? data.university.name}
          {data.code ? ` · ${data.code}` : ""}
        </p>
        <h1 className="text-2xl font-semibold tracking-tight">{data.name}</h1>
        {data.description && (
          <p className="text-muted-foreground">{data.description}</p>
        )}
        <ReportButton
          targetType="course"
          targetId={data.id}
          label={data.name}
          className="-ml-2 self-start"
        />
      </div>

      {hasEnrollmentTip(data.university.slug) && (
        <EnrollmentTip hint="Mira en qué secciones y horarios se dicta y arma tu semana en UTEC Horarios." />
      )}

      <section className="flex flex-col gap-3">
        <h2 className="font-semibold">En las mallas</h2>
        {data.appearances.length === 0 && (
          <p className="text-sm text-muted-foreground">
            No aparece en ninguna malla publicada.
          </p>
        )}
        {appearances.map((a) => (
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

      <CourseResources
        courseId={id}
        kind={typeof query.tipo === "string" ? query.tipo : undefined}
        page={query.pagina}
        discussionsPage={query.debates}
      />

      <CourseDiscussions
        courseId={id}
        page={query.debates}
        resourcePage={query.pagina}
        kind={typeof query.tipo === "string" ? query.tipo : undefined}
      />
    </>
  );
}
