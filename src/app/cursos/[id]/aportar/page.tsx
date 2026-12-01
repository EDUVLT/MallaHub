import Link from "next/link";
import { notFound } from "next/navigation";
import { LoadingSwap } from "@/components/motion/transitions";
import { publishedAppearances } from "@/lib/api/course-curricula";
import { serverApi } from "@/lib/api/server";
import { ContributeForm } from "./contribute-form";

export const metadata = {
  robots: { index: false, follow: false },
  title: "Aportar recurso",
};

export default function ContributePage({
  params,
  searchParams,
}: PageProps<"/cursos/[id]/aportar">) {
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-6 px-4 py-12">
      <LoadingSwap>
        <Contribute params={params} searchParams={searchParams} />
      </LoadingSwap>
    </main>
  );
}

async function Contribute({
  params,
  searchParams,
}: PageProps<"/cursos/[id]/aportar">) {
  const [{ id }, query] = await Promise.all([params, searchParams]);
  const api = await serverApi();
  const { data, response } = await api.GET("/api/academic/courses/{id}", {
    params: { path: { id } },
  });
  if (response.status === 404) notFound();
  const appearances = data ? publishedAppearances(data) : [];
  const curriculumId = appearances.find((a) => a.curriculum.id === query.malla)
    ?.curriculum.id;

  return (
    <>
      <div className="flex flex-col gap-1">
        <Link
          href={`/cursos/${id}${curriculumId ? `?malla=${curriculumId}` : ""}#recursos`}
          className="text-sm text-muted-foreground underline-offset-4 hover:underline"
        >
          ← {data ? data.name : "Volver al curso"}
        </Link>
        <h1 className="text-2xl font-semibold tracking-tight">
          Aportar un recurso
        </h1>
        <p className="text-sm text-muted-foreground text-pretty">
          Todo aporte pasa por revisión antes de publicarse. Solo se comparte
          material que puedas compartir: tuyo, con licencia abierta,
          institucional (sílabos) o del docente con su permiso.
        </p>
      </div>
      <ContributeForm
        courseId={id}
        appearances={appearances}
        selectedCurriculumId={curriculumId}
      />
    </>
  );
}
