"use client";

import { Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import {
  createContext,
  type FormEvent,
  type ReactNode,
  use,
  useEffect,
  useRef,
  useState,
} from "react";
import { FormError } from "@/components/auth/auth-card";
import { PostGate, textareaClass } from "@/components/discussions/post-gate";
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import { apiErrorMessage } from "@/lib/api/academic";
import { api } from "@/lib/api/client";
import { BODY_MAX } from "@/lib/api/discussions";

/**
 * La página se renderiza en el servidor sin sesión; aquí se pregunta (con la cookie de
 * quien mira) qué mensajes son suyos, para ofrecer «Borrar» solo en esos.
 */
const Mine = createContext<ReadonlySet<string>>(new Set());

export function MineProvider({
  threadId,
  revision,
  children,
}: {
  threadId: string;
  /** Cambia cuando llegan respuestas nuevas (tras `router.refresh()`): vuelve a preguntar. */
  revision: string;
  children: ReactNode;
}) {
  const [mine, setMine] = useState<ReadonlySet<string>>(new Set());
  // `revision` no se lee: es el disparador para volver a preguntar tras una respuesta nueva.
  // biome-ignore lint/correctness/useExhaustiveDependencies: dependencia intencional
  useEffect(() => {
    let alive = true;
    api
      .GET("/api/discussions/{id}", { params: { path: { id: threadId } } })
      .then(({ data }) => {
        if (!alive || !data) return;
        const ids = data.replies.filter((r) => r.isMine).map((r) => r.id);
        if (data.isMine) ids.push(data.id);
        setMine(new Set(ids));
      });
    return () => {
      alive = false;
    };
  }, [threadId, revision]);
  return <Mine value={mine}>{children}</Mine>;
}

/** «Borrar» en un mensaje propio, con confirmación en el mismo lugar. */
export function DeletePostButton({
  kind,
  id,
  courseId,
}: {
  kind: "thread" | "reply";
  id: string;
  courseId: string;
}) {
  const mine = use(Mine);
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  if (!mine.has(id)) return null;

  async function remove() {
    setPending(true);
    setError("");
    const { error } =
      kind === "thread"
        ? await api.DELETE("/api/discussions/{id}", {
            params: { path: { id } },
          })
        : await api.DELETE("/api/discussions/replies/{id}", {
            params: { path: { id } },
          });
    if (error) {
      setPending(false);
      setError(apiErrorMessage(error, "No pudimos borrarlo."));
      return;
    }
    if (kind === "thread") router.push(`/cursos/${courseId}#debates`);
    else router.refresh();
  }

  if (!confirming) {
    return (
      <Button
        variant="ghost"
        size="sm"
        onClick={() => setConfirming(true)}
        className="text-muted-foreground"
      >
        <Trash2 aria-hidden />
        Borrar
      </Button>
    );
  }
  return (
    <span className="inline-flex flex-wrap items-center gap-2 text-sm">
      <span>
        {kind === "thread"
          ? "¿Borrar el tema y ocultar sus respuestas?"
          : "¿Borrar tu respuesta?"}
      </span>
      <Button
        variant="destructive"
        size="sm"
        disabled={pending}
        onClick={remove}
      >
        {pending ? "Borrando…" : "Sí, borrar"}
      </Button>
      <Button
        variant="ghost"
        size="sm"
        disabled={pending}
        onClick={() => setConfirming(false)}
      >
        Cancelar
      </Button>
      {error && (
        <span role="alert" className="text-destructive">
          {error}
        </span>
      )}
    </span>
  );
}

export function ReplyForm({ threadId }: { threadId: string }) {
  return (
    <PostGate action="responder">
      <Form threadId={threadId} />
    </PostGate>
  );
}

function Form({ threadId }: { threadId: string }) {
  const router = useRouter();
  const form = useRef<HTMLFormElement>(null);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const body = String(new FormData(event.currentTarget).get("body") ?? "");
    setPending(true);
    setError("");
    const { data, error } = await api.POST("/api/discussions/{id}/replies", {
      params: { path: { id: threadId } },
      body: { body },
    });
    setPending(false);
    if (!data) {
      setError(apiErrorMessage(error, "No pudimos publicar tu respuesta."));
      return;
    }
    form.current?.reset();
    router.refresh();
  }

  return (
    <form
      ref={form}
      onSubmit={onSubmit}
      aria-busy={pending}
      className="flex flex-col gap-3"
    >
      <Field>
        <FieldLabel htmlFor="reply">Tu respuesta</FieldLabel>
        <textarea
          id="reply"
          name="body"
          required
          maxLength={BODY_MAX}
          rows={4}
          className={textareaClass}
        />
        <FieldDescription>
          Se publica al instante. Sin datos personales ni copias de exámenes.
        </FieldDescription>
      </Field>
      <FormError message={error} />
      <Button type="submit" disabled={pending} className="min-h-11 self-start">
        {pending ? "Publicando…" : "Responder"}
      </Button>
    </form>
  );
}
