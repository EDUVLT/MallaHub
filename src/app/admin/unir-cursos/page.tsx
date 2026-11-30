import type { Metadata } from "next";
import { PanelShell } from "@/components/panel/panel-shell";
import { AdminGate } from "../admin-gate";
import { CourseMerge } from "./course-merge";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
  title: "Unir cursos",
};

export default function CourseMergePage() {
  return (
    <PanelShell
      eyebrow="Panel de equipo"
      title="Unir cursos"
      description="Elige el curso que desaparecerá y el que conservará su identidad. Revisa las mallas y el contenido antes de confirmar."
    >
      <AdminGate>
        <CourseMerge />
      </AdminGate>
    </PanelShell>
  );
}
