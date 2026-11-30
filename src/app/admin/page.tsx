import type { Metadata } from "next";
import { PanelShell } from "@/components/panel/panel-shell";
import { AdminGate } from "./admin-gate";
import { Catalog } from "./catalog";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
  title: "Administración",
};

export default function AdminPage() {
  return (
    <PanelShell
      eyebrow="Panel de equipo"
      title="Catálogo"
      description="Universidades, carreras y mallas. Las mallas en borrador no son públicas hasta publicarlas."
    >
      <AdminGate>
        <Catalog />
      </AdminGate>
    </PanelShell>
  );
}
