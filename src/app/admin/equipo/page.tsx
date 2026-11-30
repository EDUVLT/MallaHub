import type { Metadata } from "next";
import Link from "next/link";
import { AdminGate } from "../admin-gate";
import { Team } from "./team";

export const metadata: Metadata = { title: "Equipo · MallaHub" };

export default function TeamPage() {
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
        <h1 className="font-heading text-3xl font-semibold">Equipo</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Gestiona el acceso al catálogo y a moderación.
        </p>
      </div>
      <AdminGate roles={["admin"]}>
        <Team />
      </AdminGate>
    </main>
  );
}
