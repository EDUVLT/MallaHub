import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { OriginBadge } from "@/components/brand/curriculum-badges";
import { LoadingSwap } from "@/components/motion/transitions";
import { getUniversities } from "@/lib/api/seo";

type Props = { params: Promise<{ universidad: string; carrera: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { universidad, carrera } = await params;
  const universities = await getUniversities();
  const university = universities?.find((u) => u.slug === universidad);
  const program = university?.programs.find((p) => p.slug === carrera);
  // Lista cargada y sin carrera con mallas publicadas: 404 real.
  if (universities && !program?.curricula.some((c) => c.status === "published"))
    notFound();
  if (!program || !university) return { title: "Carrera" };
  return {
    title: `Mallas de ${program.name} · ${university.shortName ?? university.name}`,
    description: `Consulta las mallas curriculares publicadas de ${program.name} en ${university.name}, con cursos organizados por ciclo y créditos.`,
    alternates: { canonical: `/universidades/${universidad}/${carrera}` },
  };
}

// Los datos llegan en tiempo de petición: van dentro de Suspense para no bloquear el prerender.
export default function ProgramPage({ params }: Props) {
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
  const { universidad, carrera } = await params;
  const university = (await getUniversities())?.find(
    (u) => u.slug === universidad,
  );
  const program = university?.programs.find((p) => p.slug === carrera);
  const curricula = program?.curricula.filter((c) => c.status === "published");
  if (!university || !program || !curricula?.length) notFound();
  return (
    <>
      <nav aria-label="Migas de pan" className="text-sm text-muted-foreground">
        <Link href="/universidades" className="underline underline-offset-4">
          Universidades
        </Link>{" "}
        /{" "}
        <Link
          href={`/universidades/${universidad}`}
          className="underline underline-offset-4"
        >
          {university.shortName ?? university.name}
        </Link>{" "}
        / {program.name}
      </nav>
      <div>
        <p className="eyebrow">Explorar mallas</p>
        <h1 className="text-2xl font-semibold tracking-tight">
          {program.name}
        </h1>
        <p className="text-muted-foreground">
          {university.name} · Mallas publicadas
        </p>
      </div>
      <ul className="grid gap-4 sm:grid-cols-2">
        {curricula.map((curriculum) => (
          <li
            key={curriculum.id}
            className="flex items-center gap-3 rounded-xl border bg-card p-5"
          >
            <Link
              href={`/universidades/${universidad}/${carrera}/${curriculum.slug}`}
              className="tap inline-flex items-center font-medium underline underline-offset-4"
            >
              {curriculum.name}
            </Link>
            <OriginBadge origin={curriculum.origin} />
          </li>
        ))}
      </ul>
    </>
  );
}
