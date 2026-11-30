"use client";

import { Flag, X } from "lucide-react";
import { type FormEvent, useRef, useState } from "react";
import { FormError } from "@/components/auth/auth-card";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { apiErrorMessage } from "@/lib/api/academic";
import { api } from "@/lib/api/client";
import {
  REASON_LABEL,
  REASONS_FOR,
  type ReportReason,
  type ReportTarget,
} from "@/lib/api/moderation";
import { cn } from "@/lib/utils";

const fieldClass =
  "w-full rounded-lg border border-input bg-transparent px-2.5 py-2 text-base outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 md:text-sm dark:bg-input/30";

const TITLE: Record<ReportTarget, string> = {
  resource: "Reportar este recurso",
  course: "Reportar un error en este curso",
  curriculum: "Reportar un error en esta malla",
  thread: "Reportar este tema",
  reply: "Reportar esta respuesta",
};

/**
 * «Reportar»: abre un diálogo para avisar a moderación. Funciona sin cuenta (por ejemplo,
 * un docente que pide retirar su material), en cuyo caso se puede dejar un correo.
 */
export function ReportButton({
  targetType,
  targetId,
  label,
  className,
}: {
  targetType: ReportTarget;
  targetId: string;
  /** Nombre de lo reportado, para el lector de pantalla. */
  label: string;
  className?: string;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [signedIn, setSignedIn] = useState<boolean | null>(null);
  const [reason, setReason] = useState<ReportReason>(
    REASONS_FOR[targetType][0],
  );
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const [sent, setSent] = useState(false);

  async function open() {
    setError("");
    setSent(false);
    dialog.current?.showModal();
    if (signedIn === null) {
      const { response } = await api.GET("/api/me");
      setSignedIn(response.status !== 401);
    }
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const email = String(data.get("contactEmail") ?? "").trim();
    setPending(true);
    setError("");
    const { error, response } = await api.POST("/api/reports", {
      body: {
        targetType,
        targetId,
        reason,
        details: String(data.get("details") ?? ""),
        contactEmail: email || null,
      },
    });
    setPending(false);
    if (response.status === 429) {
      setError(
        "Enviaste varios reportes seguidos. Inténtalo de nuevo en un rato.",
      );
      return;
    }
    if (error) {
      setError(apiErrorMessage(error, "No pudimos enviar el reporte."));
      return;
    }
    setSent(true);
  }

  return (
    <>
      <button
        type="button"
        onClick={open}
        className={cn(
          "inline-flex min-h-11 items-center gap-1.5 rounded-lg px-2 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
          className,
        )}
      >
        <Flag aria-hidden className="size-4" />
        Reportar
        <span className="sr-only"> {label}</span>
      </button>
      {/* biome-ignore lint/a11y/useKeyWithClickEvents: el clic en el fondo es solo un atajo de ratón; Esc ya cierra el <dialog> */}
      <dialog
        ref={dialog}
        aria-labelledby={`report-title-${targetId}`}
        onClick={(e) => e.target === e.currentTarget && dialog.current?.close()}
        className="m-auto w-[min(32rem,calc(100vw-2rem))] rounded-xl border bg-background p-0 text-foreground backdrop:bg-black/60 open:animate-in open:fade-in-0 open:zoom-in-95"
      >
        <div className="flex flex-col gap-4 p-5">
          <div className="flex items-start justify-between gap-3">
            <div className="flex flex-col gap-1">
              <h2
                id={`report-title-${targetId}`}
                className="font-semibold text-lg"
              >
                {TITLE[targetType]}
              </h2>
              <p className="text-sm text-muted-foreground text-pretty">
                {label}
              </p>
            </div>
            <Button
              variant="ghost"
              onClick={() => dialog.current?.close()}
              className="min-h-11 min-w-11"
              aria-label="Cerrar"
            >
              <X aria-hidden />
            </Button>
          </div>

          {sent ? (
            <output className="flex flex-col gap-3 text-sm">
              <p>
                Gracias. Un moderador lo revisará; si corresponde, el contenido
                se corregirá o retirará.
              </p>
              <Button onClick={() => dialog.current?.close()}>Cerrar</Button>
            </output>
          ) : (
            <form onSubmit={onSubmit}>
              <FieldGroup>
                <Field>
                  <FieldLabel htmlFor={`reason-${targetId}`}>
                    ¿Qué pasa?
                  </FieldLabel>
                  <select
                    id={`reason-${targetId}`}
                    value={reason}
                    onChange={(e) => setReason(e.target.value as ReportReason)}
                    className={cn(fieldClass, "h-10")}
                  >
                    {REASONS_FOR[targetType].map((r) => (
                      <option key={r} value={r}>
                        {REASON_LABEL[r]}
                      </option>
                    ))}
                  </select>
                </Field>
                <Field>
                  <FieldLabel htmlFor={`details-${targetId}`}>
                    Detalle
                  </FieldLabel>
                  <textarea
                    id={`details-${targetId}`}
                    name="details"
                    required
                    minLength={10}
                    maxLength={1000}
                    rows={4}
                    placeholder={
                      reason === "copyright"
                        ? "Ej.: soy el docente del curso y no autoricé compartir estas diapositivas"
                        : reason === "wrong_info"
                          ? "Ej.: el prerrequisito correcto es Cálculo II, según el sílabo 2025"
                          : "Cuéntanos qué viste"
                    }
                    className={fieldClass}
                  />
                </Field>
                {signedIn === false && (
                  <Field>
                    <FieldLabel htmlFor={`contact-${targetId}`}>
                      Correo de contacto{" "}
                      <span className="font-normal text-muted-foreground">
                        (opcional)
                      </span>
                    </FieldLabel>
                    <Input
                      id={`contact-${targetId}`}
                      name="contactEmail"
                      type="email"
                      autoComplete="email"
                      maxLength={254}
                    />
                    <FieldDescription>
                      Solo lo ve el equipo de moderación, para responderte.
                    </FieldDescription>
                  </Field>
                )}
                <FormError message={error} />
                <Button type="submit" disabled={pending} className="min-h-11">
                  {pending ? "Enviando…" : "Enviar reporte"}
                </Button>
              </FieldGroup>
            </form>
          )}
        </div>
      </dialog>
    </>
  );
}
