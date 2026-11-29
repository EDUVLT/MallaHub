import type { Metadata } from "next";
import { AdminGate } from "../admin-gate";
import { ReviewQueue } from "./review-queue";

export const metadata: Metadata = { title: "Revisar recursos · MallaHub" };

export default function ReviewPage() {
  return (
    <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-6 px-4 py-12">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight">
          Revisar recursos
        </h1>
        <p className="text-sm text-muted-foreground text-pretty">
          Antes de aprobar, abre el archivo y comprueba que la licencia y la
          procedencia son creíbles, que no hay datos personales y, si es
          material del docente, que el permiso está claro.
        </p>
      </div>
      <AdminGate roles={["moderator", "admin"]}>
        <ReviewQueue />
      </AdminGate>
    </main>
  );
}
