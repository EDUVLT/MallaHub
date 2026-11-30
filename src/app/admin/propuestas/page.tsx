import type { Metadata } from "next";
import Link from "next/link";
import { AdminGate } from "../admin-gate";
import { ProposalReview } from "./proposal-review";

export const metadata: Metadata = {
  title: "Propuestas de electivos · MallaHub",
};

export default function ProposalsPage() {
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
        <h1 className="font-heading text-3xl font-semibold">
          Propuestas de electivos
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Cursos que la comunidad propone como opción de un grupo de electivos.
          Al aceptar, el curso se agrega como opción (y se crea si no existía).
        </p>
      </div>
      <AdminGate>
        <ProposalReview />
      </AdminGate>
    </main>
  );
}
