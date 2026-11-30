import type { Metadata } from "next";
import Link from "next/link";
import { AdminGate } from "../admin-gate";
import { CourseMerge } from "./course-merge";

export const metadata: Metadata = { title: "Unir cursos · MallaHub" };

export default function CourseMergePage() {
  return (
    <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-6 px-4 py-10">
      <Link
        href="/admin"
        className="tap inline-flex w-fit items-center text-sm text-muted-foreground hover:text-foreground"
      >
        ← Catálogo
      </Link>
      <div>
        <p className="eyebrow">Administración</p>
        <h1 className="font-heading text-3xl font-semibold">Unir cursos</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Elige el curso que desaparecerá y el que conservará su identidad.
          Revisa las mallas y el contenido antes de confirmar.
        </p>
      </div>
      <AdminGate>
        <CourseMerge />
      </AdminGate>
    </main>
  );
}
