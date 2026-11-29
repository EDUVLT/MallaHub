import type { Metadata } from "next";
import { AdminGate } from "../admin/admin-gate";
import { ModerationPanel } from "./panel";

export const metadata: Metadata = { title: "Moderación · MallaHub" };

export default function ModerationPage() {
  return (
    <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-6 px-4 py-12">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight">Moderación</h1>
        <p className="text-sm text-muted-foreground text-pretty">
          Revisa aportes y reportes. Antes de aprobar, abre el archivo y
          comprueba que la licencia y la procedencia son creíbles, que no hay
          datos personales y, si es material del docente, que el permiso está
          claro.
        </p>
      </div>
      <AdminGate roles={["moderator", "admin"]}>
        <ModerationPanel />
      </AdminGate>
    </main>
  );
}
