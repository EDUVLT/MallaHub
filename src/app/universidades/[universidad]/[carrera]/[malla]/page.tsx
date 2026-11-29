import Link from "next/link";
import { notFound } from "next/navigation";
import { OriginBadge } from "@/components/brand/curriculum-badges";
import { ReportButton } from "@/components/moderation/report-button";
import { LoadingSwap } from "@/components/motion/transitions";
import { serverApi } from "@/lib/api/server";
import { CurriculumPlanner } from "./planner";

type Params = PageProps<"/universidades/[universidad]/[carrera]/[malla]">;

export async function generateMetadata({ params }: Params) {
  const { carrera, malla } = await params;
  return { title: `${carrera} · ${malla} · MallaHub` };
}

export default function CurriculumPage({ params }: Params) {
  return (
    <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-6 px-4 py-10">
      <LoadingSwap>
        <Curriculum params={params} />
      </LoadingSwap>
    </main>
  );
}

async function Curriculum({ params }: Pick<Params, "params">) {
  const { universidad, carrera, malla } = await params;
  const api = await serverApi();
  const { data, response } = await api.GET(
    "/api/academic/universities/{university}/programs/{program}/curricula/{curriculum}",
    {
      params: {
        path: { university: universidad, program: carrera, curriculum: malla },
      },
    },
  );
  if (response.status === 404) notFound();
  if (!data) {
    return (
      <p role="alert" className="text-destructive">
        No pudimos cargar la malla. Inténtalo de nuevo más tarde.
      </p>
    );
  }

  const university = data.university.shortName ?? data.university.name;
  return (
    <>
      <div className="flex flex-col gap-2">
        <nav className="eyebrow">
          <Link href="/universidades" className="hover:text-foreground">
            Universidades
          </Link>{" "}
          / {university}
        </nav>
        <h1 className="text-2xl font-semibold tracking-tight">
          {data.program.name} · {data.name}
        </h1>
        <p className="text-sm text-muted-foreground">
          {data.university.name}
          {data.validFrom ? ` · vigente desde ${data.validFrom}` : ""} ·{" "}
          {data.terms} ciclos · {data.entries.length} cursos
          {data.totalCredits > 0 ? ` · ${data.totalCredits} créditos` : ""}
        </p>
        <p className="text-sm">
          <OriginBadge origin={data.origin} />{" "}
          {data.origin === "official" && data.sourceUrl ? (
            <a
              href={data.sourceUrl}
              className="text-muted-foreground underline underline-offset-4"
              rel="noreferrer"
              target="_blank"
            >
              Documento oficial
            </a>
          ) : (
            <span className="text-muted-foreground">
              Transcrita por la comunidad; puede tener errores.
            </span>
          )}
        </p>
        {data.notes && (
          <p className="max-w-3xl text-sm text-muted-foreground">
            {data.notes}
          </p>
        )}
        <ReportButton
          targetType="curriculum"
          targetId={data.id}
          label={`${data.program.name} · ${data.name}`}
          className="-ml-2 self-start"
        />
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
