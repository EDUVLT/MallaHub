import type { Metadata } from "next";
import { AdminGate } from "./admin-gate";
import { Catalog } from "./catalog";

export const metadata: Metadata = { title: "Administración · MallaHub" };

export default function AdminPage() {
  return (
    <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-6 px-4 py-12">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight">
          Administración
        </h1>
        <p className="text-sm text-muted-foreground">
          Universidades, carreras y mallas. Las mallas en borrador no son
          públicas hasta publicarlas.
        </p>
      </div>
      <AdminGate>
        <Catalog />
      </AdminGate>
    </main>
  );
}
