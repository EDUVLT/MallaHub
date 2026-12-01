import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { EnrollmentTip, hasEnrollmentTip } from "@/components/enrollment-tip";
import { JsonLd } from "@/components/json-ld";
import { ReportButton } from "@/components/moderation/report-button";
import { LoadingSwap } from "@/components/motion/transitions";
import { curriculumHref, KIND_LABEL } from "@/lib/api/academic";
import { publishedAppearances } from "@/lib/api/course-curricula";
import { getCourse, getCourseCounts } from "@/lib/api/seo";
import { clip, SITE_URL } from "@/lib/site";
import { CourseDiscussions } from "./course-discussions";
import { CourseResources } from "./course-resources";

export async function generateMetadata({
  params,
  searchParams,
}: PageProps<"/cursos/[id]">) {
  const [{ id }, query] = await Promise.all([params, searchParams]);
  const { data, response } = await getCourse(id);
  if (response.status === 404) notFound();
  if (!data) return { title: "Curso" };
  const counts = await getCourseCounts(id);
  const appearance =
    publishedAppearances(data).find((a) => a.curriculum.id === query.malla) ??
    publishedAppearances(data)[0];
  const code =
    appearance?.curriculum.id === query.malla ? appearance.code : data.code;
  const title = `${code ? `${code} ` : ""}${data.name} · ${data.university.shortName ?? data.university.name}`;
  // Las cifras van primero: son lo que distingue un curso de otro en el buscador.
  const totals = [
    counts.resources ? `${counts.resources} recursos` : "",
    counts.discussions ? `${counts.discussions} debates` : "",
  ].filter(Boolean);
  const description = clip(
    `${data.name} en ${data.university.name}.${totals.length ? ` ${totals.join(" y ")} de estudio.` : ""}${appearance ? ` Ciclo ${appearance.term}${appearance.credits != null ? `, ${appearance.credits} créditos` : ""}. Requiere: ${appearance.prerequisites.map((p) => p.name).join(", ") || "sin prerrequisitos"}.` : ""}`,
  );
  const page = Number(query.pagina);
  return {
    title,
    description,
    alternates: {
      canonical: `/cursos/${id}${Number.isInteger(page) && page > 1 ? `?pagina=${page}` : ""}`,
    },
    openGraph: {
      title,
      description,
      type: "website",
      siteName: "MallaHub",
      locale: "es_PE",
    },
  };
}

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
  const { data, response } = await getCourse(id);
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
      ? publishedAppearances(data).find((a) => a.curriculum.id === query.malla)
      : undefined;
  const appearances = from
    ? [from, ...data.appearances.filter((a) => a !== from)]
    : data.appearances;
  const code = from ? from.code : data.code;

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            {
              "@type": "ListItem",
              position: 1,
              name: "Universidades",
              item: `${SITE_URL}/universidades`,
            },
            {
              "@type": "ListItem",
              position: 2,
              name: data.university.name,
              item: `${SITE_URL}/universidades/${data.university.slug}`,
            },
            {
              "@type": "ListItem",
              position: 3,
              name: data.name,
              item: `${SITE_URL}/cursos/${id}`,
            },
          ],
        }}
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Course",
          name: data.name,
          ...(code ? { courseCode: code } : {}),
          description:
            data.description ??
            `${data.name}, curso de ${data.university.name}.`,
          provider: {
            "@type": "CollegeOrUniversity",
            name: data.university.name,
          },
          inLanguage: "es",
        }}
      />
      <div className="flex flex-col gap-1">
        <nav
          aria-label="Migas de pan"
          className="text-sm text-muted-foreground"
        >
          <Link href="/universidades" className="underline underline-offset-4">
            Universidades
          </Link>{" "}
          /{" "}
          <Link
            href={`/universidades/${data.university.slug}`}
            className="underline underline-offset-4"
          >
            {data.university.shortName ?? data.university.name}
          </Link>{" "}
          / {data.name}
        </nav>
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
          {code ? ` · ${code}` : ""}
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
            {a.code && (
              <span className="font-mono text-xs text-muted-foreground">
                {a.code}
              </span>
            )}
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
        appearances={publishedAppearances(data)}
        curriculumId={from?.curriculum.id}
      />

      <CourseDiscussions
        courseId={id}
        page={query.debates}
        resourcePage={query.pagina}
        kind={typeof query.tipo === "string" ? query.tipo : undefined}
        curriculumId={from?.curriculum.id}
      />
    </>
  );
}
