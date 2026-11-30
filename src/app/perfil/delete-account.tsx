"use client";

import { TriangleAlert } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useId, useState } from "react";
import { FormError } from "@/components/auth/auth-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Modal } from "@/components/ui/modal";
import { authClient } from "@/lib/auth/client";
import { removeMirrorsOf } from "@/lib/planner/storage";

/** Eliminar la cuenta (derecho de cancelación). Siempre pide la contraseña. */
export function DeleteAccount({ userId }: { userId: string }) {
  const router = useRouter();
  const id = useId();
  const [open, setOpen] = useState(false);
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const close = () => {
    setOpen(false);
    setPassword("");
    setError("");
  };

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const { error } = await authClient.deleteUser({ password });
    setBusy(false);
    if (error) {
      setError(
        error.code === "INVALID_PASSWORD"
          ? "La contraseña no es correcta."
          : "No pudimos eliminar la cuenta. Inténtalo de nuevo en unos minutos.",
      );
      return;
    }
    removeMirrorsOf(userId);
    router.push("/?cuenta=eliminada");
    router.refresh();
  }

  return (
    <section
      aria-labelledby="eliminar-cuenta"
      className="flex flex-col gap-2 rounded-lg border border-destructive/40 bg-card p-4"
    >
      <h2
        id="eliminar-cuenta"
        className="flex items-center gap-2 font-semibold"
      >
        <TriangleAlert aria-hidden className="size-4 text-destructive" />
        Zona de riesgo
      </h2>
      <p className="text-sm text-muted-foreground">
        Se borran tu cuenta, tu verificación de estudiante y tus planes
        sincronizados. No se puede deshacer.
      </p>
      <div>
        <Button variant="destructive" onClick={() => setOpen(true)}>
          Eliminar mi cuenta
        </Button>
      </div>

      <Modal
        open={open}
        onClose={close}
        title="¿Eliminar tu cuenta?"
        description="Esta acción es definitiva."
      >
        <ul className="flex list-disc flex-col gap-1.5 pl-5 text-sm text-pretty">
          <li>
            Se borran tu nombre, correo, nombre de usuario, sesiones,
            verificación de estudiante y los planes sincronizados con tu cuenta.
          </li>
          <li>
            Los materiales que aportaste y ya están publicados se mantienen,
            pero sin tu nombre (los compartiste con una licencia que lo
            permite). Si quieres que retiremos alguno, repórtalo o{" "}
            <Link href="/privacidad#derechos" className="underline">
              escríbenos
            </Link>{" "}
            antes.
          </li>
          <li>
            El avance que guardaste solo en este navegador no se borra: puedes
            limpiarlo desde la configuración del navegador.
          </li>
        </ul>
        <form onSubmit={onSubmit} className="flex flex-col gap-3">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor={`clave-${id}`}>Escribe tu contraseña</Label>
            <Input
              id={`clave-${id}`}
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="h-11"
            />
          </div>
          <FormError message={error} />
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button
              type="button"
              variant="outline"
              onClick={close}
              className="min-h-11"
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              variant="destructive"
              disabled={busy || !password}
              className="min-h-11"
            >
              {busy ? "Eliminando…" : "Eliminar definitivamente"}
            </Button>
          </div>
        </form>
      </Modal>
    </section>
  );
}
