import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { OriginBadge } from "@/components/brand/curriculum-badges";
import { LoadingSwap } from "@/components/motion/transitions";
import { getUniversities } from "@/lib/api/seo";

type Props = { params: Promise<{ universidad: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { universidad } = await params;
  const universities = await getUniversities();
  const university = universities?.find((u) => u.slug === universidad);
  // Lista cargada y sin coincidencia: 404 real (si la API falla, no se afirma nada).
  if (universities && !university) notFound();
  if (!university) return { title: "Universidad" };
  return {
    title: `Mallas de ${university.shortName ?? university.name}`,
    description: `Explora las carreras y mallas curriculares publicadas de ${university.name}. Consulta cursos, ciclos, créditos y prerrequisitos en MallaHub.`,
    alternates: { canonical: `/universidades/${universidad}` },
  };
}

// Los datos llegan en tiempo de petición: van dentro de Suspense para no bloquear el prerender.
export default function UniversityPage({ params }: Props) {
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-6 px-4 py-12">
      <LoadingSwap fallback={<ListSkeleton />}>
        <Content params={params} />
      </LoadingSwap>
    </main>
  );
}

function ListSkeleton() {
  return (
    <div aria-hidden className="flex flex-col gap-6">
      <div className="h-5 w-48 animate-pulse rounded bg-muted motion-reduce:animate-none" />
      <div className="h-8 w-72 animate-pulse rounded bg-muted motion-reduce:animate-none" />
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="h-28 animate-pulse rounded-xl bg-muted motion-reduce:animate-none" />
        <div className="h-28 animate-pulse rounded-xl bg-muted motion-reduce:animate-none" />
      </div>
    </div>
  );
}

async function Content({ params }: Props) {
  const { universidad } = await params;
  const university = (await getUniversities())?.find(
    (u) => u.slug === universidad,
  );
  if (!university) notFound();
  return (
    <>
      <nav aria-label="Migas de pan" className="text-sm text-muted-foreground">
        <Link href="/universidades" className="underline underline-offset-4">
          Universidades
        </Link>{" "}
        / {university.shortName ?? university.name}
      </nav>
      <div>
        <p className="eyebrow">Explorar mallas</p>
        <h1 className="text-2xl font-semibold tracking-tight">
          {university.name}
        </h1>
        <p className="text-muted-foreground">
          Carreras y mallas publicadas en {university.country.name}.
        </p>
      </div>
      <ul className="grid gap-4 sm:grid-cols-2">
        {university.programs
          .filter((p) => p.curricula.some((c) => c.status === "published"))
          .map((program) => (
            <li key={program.id} className="rounded-xl border bg-card p-5">
              <h2 className="font-semibold">
                <Link
                  className="tap inline-flex items-center underline underline-offset-4"
                  href={`/universidades/${universidad}/${program.slug}`}
                >
                  {program.name}
                </Link>
              </h2>
              <ul className="mt-3 space-y-2">
                {program.curricula
                  .filter((c) => c.status === "published")
                  .map((curriculum) => (
                    <li key={curriculum.id} className="flex items-center gap-2">
                      <Link
                        className="tap inline-flex items-center underline underline-offset-4"
                        href={`/universidades/${universidad}/${program.slug}/${curriculum.slug}`}
                      >
                        {curriculum.name}
                      </Link>
                      <OriginBadge origin={curriculum.origin} />
                    </li>
                  ))}
              </ul>
            </li>
          ))}
      </ul>
    </>
  );
}
