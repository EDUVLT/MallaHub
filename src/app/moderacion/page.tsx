import type { Metadata } from "next";
import { PanelShell } from "@/components/panel/panel-shell";
import { AdminGate } from "../admin/admin-gate";
import { ModerationPanel } from "./panel";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
  title: "Moderación",
};

export default function ModerationPage() {
  return (
    <PanelShell
      eyebrow="Panel de equipo"
      title="Moderación"
      description="Revisa aportes y reportes. Antes de aprobar, abre el archivo y comprueba la licencia, la procedencia, los datos personales y, si es material del docente, el permiso."
    >
      <AdminGate roles={["moderator", "admin"]}>
        <ModerationPanel />
      </AdminGate>
    </PanelShell>
  );
}
