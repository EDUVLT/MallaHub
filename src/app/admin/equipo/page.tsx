import type { Metadata } from "next";
import { PanelShell } from "@/components/panel/panel-shell";
import { AdminGate } from "../admin-gate";
import { Team } from "./team";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
  title: "Equipo",
};

export default function TeamPage() {
  return (
    <PanelShell
      eyebrow="Panel de equipo"
      title="Equipo"
      description="Gestiona el acceso al catálogo y a moderación."
    >
      <AdminGate roles={["admin"]}>
        <Team />
      </AdminGate>
    </PanelShell>
  );
}
