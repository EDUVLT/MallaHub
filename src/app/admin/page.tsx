import type { Metadata } from "next";
import Link from "next/link";
import { AdminGate } from "./admin-gate";
import { Catalog } from "./catalog";

export const metadata: Metadata = { title: "Administración · MallaHub" };

export default function AdminPage() {
  return (
    <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-6 px-4 py-12">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight">Catálogo</h1>
        <p className="text-sm text-muted-foreground">
          Universidades, carreras y mallas. Las mallas en borrador no son
          públicas hasta publicarlas.
        </p>
      </div>
      <div className="flex flex-wrap gap-2">
        <AdminGate hideWhenDenied>
          <Link
            href="/admin/unir-cursos"
            className="tap inline-flex w-fit items-center rounded-lg border border-border px-4 text-sm font-medium hover:bg-muted"
          >
            Unir cursos
          </Link>
        </AdminGate>
        <AdminGate hideWhenDenied>
          <Link
            href="/admin/propuestas"
            className="tap inline-flex w-fit items-center rounded-lg border border-border px-4 text-sm font-medium hover:bg-muted"
          >
            Propuestas de electivos
          </Link>
        </AdminGate>
        <AdminGate roles={["admin"]} hideWhenDenied>
          <Link
            href="/admin/equipo"
            className="tap inline-flex w-fit items-center rounded-lg border border-border px-4 text-sm font-medium hover:bg-muted"
          >
            Equipo
          </Link>
        </AdminGate>
      </div>
      <AdminGate>
        <Catalog />
      </AdminGate>
    </main>
  );
}
