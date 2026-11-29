"use client";

import { useSearchParams } from "next/navigation";

/** Confirmación tras eliminar la cuenta (Mi perfil → Eliminar mi cuenta). */
export function AccountDeletedNotice() {
  const params = useSearchParams();
  if (params.get("cuenta") !== "eliminada") return null;
  return (
    <output className="rounded-md border-l-2 border-success bg-success/10 px-3 py-2 text-sm">
      Tu cuenta y sus datos se eliminaron. Gracias por haber usado MallaHub.
    </output>
  );
}
