import type { Metadata } from "next";
import { PanelShell } from "@/components/panel/panel-shell";
import { AdminGate } from "../admin-gate";
import { ProposalReview } from "./proposal-review";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
  title: "Propuestas de electivos",
};

export default function ProposalsPage() {
  return (
    <PanelShell
      eyebrow="Panel de equipo"
      title="Propuestas de electivos"
      description="Cursos que la comunidad propone como opción de un grupo de electivos. Al aceptar, el curso se agrega como opción y se crea si no existía."
    >
      <AdminGate>
        <ProposalReview />
      </AdminGate>
    </PanelShell>
  );
}
