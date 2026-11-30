import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { LoadingSwap } from "@/components/motion/transitions";
import { serverApi } from "@/lib/api/server";
import { NewThreadForm } from "./new-thread-form";

export const metadata = {
  robots: { index: false, follow: false },
  title: "Nuevo tema",
};

export default function NewThreadPage({
  params,
}: PageProps<"/cursos/[id]/debates/nuevo">) {
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-6 px-4 py-12">
      <LoadingSwap>
        <NewThread params={params} />
      </LoadingSwap>
    </main>
  );
}

async function NewThread({
  params,
}: Pick<PageProps<"/cursos/[id]/debates/nuevo">, "params">) {
  const { id } = await params;
  const api = await serverApi();
  const { data, response } = await api.GET("/api/academic/courses/{id}", {
    params: { path: { id } },
  });
  if (response.status === 404) notFound();

  return (
    <>
      <div className="flex flex-col gap-1">
        <Link
          href={`/cursos/${id}#debates`}
          className="tap -ml-1 mb-2 inline-flex items-center gap-1.5 self-start rounded-md px-1 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft aria-hidden className="size-4" />
          {data ? data.name : "Volver al curso"}
        </Link>
        <h1 className="text-2xl font-semibold tracking-tight">Nuevo tema</h1>
        <p className="text-sm text-muted-foreground text-pretty">
          Pregunta, comparte un consejo o cuenta cómo te fue. Sé amable: los
          mensajes que falten el respeto se retiran.
        </p>
      </div>
      <NewThreadForm courseId={id} />
    </>
  );
}
