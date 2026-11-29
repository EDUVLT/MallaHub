import type { Metadata } from "next";
import Link from "next/link";
import { AdminGate } from "../../admin-gate";
import { CurriculumEditor } from "./curriculum-editor";

export const metadata: Metadata = { title: "Editar malla · MallaHub" };

export default function EditCurriculumPage({
  params,
}: PageProps<"/admin/mallas/[id]">) {
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-6 px-4 py-12">
      <Link
        href="/admin"
        className="text-sm text-muted-foreground hover:text-foreground"
      >
        ← Administración
      </Link>
      <AdminGate>
        <CurriculumEditor params={params} />
      </AdminGate>
    </main>
  );
}
