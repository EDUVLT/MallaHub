"use client";

import Link from "next/link";
import { useState } from "react";
import { buttonVariants } from "@/components/ui/button";
import { Skeleton, SkeletonRegion } from "@/components/ui/skeleton";
import { apiErrorMessage } from "@/lib/api/academic";
import { api } from "@/lib/api/client";

type Access = "idle" | "loading" | "anonymous" | "not-allowed" | "allowed";

/**
 * «¿Falta un curso?»: un estudiante verificado propone un curso para un grupo de
 * electivos. Lo revisa el equipo antes de que aparezca como opción.
 */
export function ProposeOption({
  curriculumId,
  groupId,
  groupName,
}: {
  curriculumId: string;
  groupId: string;
  groupName: string;
}) {
  const [access, setAccess] = useState<Access>("idle");
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [note, setNote] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);

  // Se pregunta por la sesión solo al abrir: la mayoría nunca lo abre.
  async function onToggle(open: boolean) {
    if (!open || access !== "idle") return;
    setAccess("loading");
    const { data, response } = await api.GET("/api/me");
    if (response.status === 401) return setAccess("anonymous");
    setAccess(
      data?.studentVerification || (data && data.role !== "user")
        ? "allowed"
        : "not-allowed",
    );
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return setError("Escribe el nombre del curso.");
    setSending(true);
    setError("");
    const { error: failure } = await api.POST(
      "/api/academic/elective-proposals",
      {
        body: {
          curriculumId,
          groupId,
          name: name.trim(),
          code: code.trim() || null,
          note: note.trim() || null,
        },
      },
    );
    setSending(false);
    if (failure) {
      return setError(
        apiErrorMessage(failure, "No pudimos enviar tu propuesta."),
      );
    }
    setSent(true);
    setName("");
    setCode("");
    setNote("");
  }

  return (
    <details
      className="mt-3 rounded-md border border-dashed p-2"
      onToggle={(e) => onToggle(e.currentTarget.open)}
    >
      <summary className="tap flex cursor-pointer items-center text-sm font-medium">
        ¿Falta un curso? Propónlo
      </summary>
      <div className="mt-2 text-sm">
        {(access === "idle" || access === "loading") && (
          <SkeletonRegion
            label="Cargando el formulario para proponer un curso"
            className="gap-2"
          >
            <Skeleton className="h-10 w-full" />
            <div className="flex gap-2">
              <div className="min-w-0 flex-[2] space-y-1">
                <Skeleton className="h-4 w-28" />
                <Skeleton className="h-11 w-full rounded-md border" />
              </div>
              <div className="min-w-0 flex-1 space-y-1">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-11 w-full rounded-md border" />
              </div>
            </div>
            <div className="space-y-1">
              <Skeleton className="h-4 w-36" />
              <Skeleton className="h-16 w-full rounded-md border" />
            </div>
            <Skeleton className="h-11 w-36" />
          </SkeletonRegion>
        )}
        {access === "anonymous" && (
          <p className="text-muted-foreground">
            <Link href="/ingresar" className="underline underline-offset-2">
              Inicia sesión
            </Link>{" "}
            con tu correo institucional para proponer cursos.
          </p>
        )}
        {access === "not-allowed" && (
          <p className="text-muted-foreground">
            Solo los estudiantes verificados (con correo institucional) pueden
            proponer cursos.
          </p>
        )}
        {access === "allowed" && sent && (
          <div aria-live="polite" className="flex flex-col gap-2">
            <p>
              Gracias. El equipo revisará tu propuesta; mira en qué quedó en{" "}
              <Link href="/perfil" className="underline underline-offset-2">
                tu perfil
              </Link>
              .
            </p>
            <button
              type="button"
              onClick={() => setSent(false)}
              className={buttonVariants({
                variant: "outline",
                className: "self-start",
              })}
            >
              Proponer otro
            </button>
          </div>
        )}
        {access === "allowed" && !sent && (
          <form onSubmit={submit} className="flex flex-col gap-2">
            <p className="text-muted-foreground">
              Propón un curso que se pueda llevar como «{groupName}». Lo revisa
              el equipo antes de publicarlo.
            </p>
            <div className="flex flex-wrap gap-2">
              <label className="min-w-0 flex-[2] text-xs">
                Nombre del curso
                <input
                  value={name}
                  maxLength={200}
                  required
                  onChange={(e) => setName(e.target.value)}
                  className="tap mt-1 w-full rounded-md border bg-background px-3 text-sm"
                />
              </label>
              <label className="min-w-0 flex-1 text-xs">
                Código (opcional)
                <input
                  value={code}
                  maxLength={20}
                  onChange={(e) => setCode(e.target.value)}
                  className="tap mt-1 w-full rounded-md border bg-background px-3 text-sm"
                />
              </label>
            </div>
            <label className="text-xs">
              Comentario (opcional)
              <textarea
                value={note}
                maxLength={500}
                rows={2}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Por ejemplo: en qué ciclo se dictó"
                className="mt-1 w-full rounded-md border bg-background px-3 py-2 text-sm"
              />
            </label>
            {error && (
              <p role="alert" className="text-destructive">
                {error}
              </p>
            )}
            <button
              type="submit"
              disabled={sending}
              className={buttonVariants({ className: "self-start" })}
            >
              {sending ? "Enviando…" : "Enviar propuesta"}
            </button>
          </form>
        )}
      </div>
    </details>
  );
}
