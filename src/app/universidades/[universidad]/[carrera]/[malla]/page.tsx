import Link from "next/link";
import { notFound } from "next/navigation";
import { OriginBadge } from "@/components/brand/curriculum-badges";
import { JsonLd } from "@/components/json-ld";
import { ReportButton } from "@/components/moderation/report-button";
import { LoadingSwap } from "@/components/motion/transitions";
import { getCurriculum } from "@/lib/api/seo";
import { clip, curriculumLabel, SITE_URL } from "@/lib/site";
import { CurriculumSkeleton } from "./curriculum-skeleton";
import { CurriculumPlanner } from "./planner";

type Params = PageProps<"/universidades/[universidad]/[carrera]/[malla]">;

export async function generateMetadata({ params }: Params) {
  const { universidad, carrera, malla } = await params;
  const { data, response } = await getCurriculum(universidad, carrera, malla);
  // En los metadatos, notFound() aún puede fijar el estado 404 (la página ya hace streaming).
  if (response.status === 404) notFound();
  if (!data) return { title: "Malla curricular" };
  const label = curriculumLabel(data.name);
  const title = `Malla ${label} de ${data.program.name} · ${data.university.shortName ?? data.university.name}`;
  const description = clip(
    `Malla ${label} de ${data.program.name} en ${data.university.name}: ${data.entries.length} cursos, ${data.terms} ciclos y ${data.totalCredits} créditos. Consulta requisitos y planifica tu avance.`,
  );
  return {
    title,
    description,
    alternates: {
      canonical: `/universidades/${universidad}/${carrera}/${malla}`,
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

export default function CurriculumPage({ params }: Params) {
  return (
    <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-6 px-4 py-10">
      <LoadingSwap fallback={<CurriculumSkeleton />}>
        <Curriculum params={params} />
      </LoadingSwap>
    </main>
  );
}

async function Curriculum({ params }: Pick<Params, "params">) {
  const { universidad, carrera, malla } = await params;
  const { data, response } = await getCurriculum(universidad, carrera, malla);
  if (response.status === 404) notFound();
  if (!data) {
    return (
      <p role="alert" className="text-destructive">
        No pudimos cargar la malla. Inténtalo de nuevo en unos segundos; tu
        avance guardado en este dispositivo está a salvo.
      </p>
    );
  }

  const university = data.university.shortName ?? data.university.name;
  const official = data.origin === "official";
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
              item: `${SITE_URL}/universidades/${universidad}`,
            },
            {
              "@type": "ListItem",
              position: 3,
              name: data.program.name,
              item: `${SITE_URL}/universidades/${universidad}/${carrera}`,
            },
            {
              "@type": "ListItem",
              position: 4,
              name: data.name,
              item: `${SITE_URL}/universidades/${universidad}/${carrera}/${malla}`,
            },
          ],
        }}
      />
      <div className="flex flex-col gap-2">
        <nav className="eyebrow">
          <Link
            href="/universidades"
            className="tap inline-flex items-center hover:text-foreground"
          >
            Universidades
          </Link>{" "}
          /{" "}
          <Link
            href={`/universidades/${universidad}`}
            className="tap inline-flex items-center hover:text-foreground"
          >
            {university}
          </Link>{" "}
          /{" "}
          <Link
            href={`/universidades/${universidad}/${carrera}`}
            className="tap inline-flex items-center hover:text-foreground"
          >
            {data.program.name}
          </Link>{" "}
          / {data.name}
        </nav>
        <h1 className="text-2xl font-semibold tracking-tight">
          {data.program.name} · {data.name}
        </h1>
        {/* Metadatos, procedencia y reportar en una sola franja: el grafo sube. */}
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
          <span>
            {data.university.name}
            {data.validFrom ? ` · vigente desde ${data.validFrom}` : ""} ·{" "}
            {data.terms} ciclos · {data.entries.length} cursos
            {data.totalCredits > 0 ? ` · ${data.totalCredits} créditos` : ""}
          </span>
          <OriginBadge origin={data.origin} />
          {official && data.sourceUrl && (
            <a
              href={data.sourceUrl}
              className="tap inline-flex items-center underline underline-offset-4 hover:text-foreground"
              rel="noreferrer"
              target="_blank"
            >
              Documento oficial
            </a>
          )}
          <ReportButton
            targetType="curriculum"
            targetId={data.id}
            label={`${data.program.name} · ${data.name}`}
            className="-ml-1"
          />
          {(!official || data.notes) && (
            <details className="group open:basis-full">
              <summary className="tap inline-flex cursor-pointer list-none items-center underline underline-offset-4 hover:text-foreground [&::-webkit-details-marker]:hidden">
                {official ? "Notas de la malla" : "Qué significa «comunitaria»"}
              </summary>
              <div className="mt-1 flex max-w-3xl flex-col gap-1 text-pretty">
                {!official && (
                  <p>
                    La transcribió la comunidad, no la universidad: puede tener
                    errores. Si ves uno, usa «Reportar».
                  </p>
                )}
                {data.notes && <p>{data.notes}</p>}
              </div>
            </details>
          )}
        </div>
      </div>
      <CurriculumPlanner
        curriculum={data}
        meta={{
          label: `${data.program.name} · ${data.name} · ${university}`,
          path: `/universidades/${universidad}/${carrera}/${malla}`,
        }}
      />
    </>
  );
}
