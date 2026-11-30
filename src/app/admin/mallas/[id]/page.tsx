import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { AdminGate } from "../../admin-gate";
import { CurriculumEditor } from "./curriculum-editor";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
  title: "Editar malla",
};

// La ruta depende del id en tiempo de petición: este marcador lo declara para que los
// metadatos heredados (imagen para compartir) no bloqueen el prerender del resto.
async function Connection() {
  await connection();
  return null;
}

export default function EditCurriculumPage({
  params,
}: PageProps<"/admin/mallas/[id]">) {
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-6 px-4 py-12">
      <Link
        href="/admin"
        className="text-sm text-muted-foreground hover:text-foreground"
      >
        ← Catálogo
      </Link>
      <AdminGate>
        <CurriculumEditor params={params} />
      </AdminGate>
      <Suspense>
        <Connection />
      </Suspense>
    </main>
  );
}
