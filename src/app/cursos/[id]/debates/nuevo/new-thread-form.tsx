"use client";

import { useRouter } from "next/navigation";
import { type FormEvent, useState } from "react";
import { FormError } from "@/components/auth/auth-card";
import { PostGate, textareaClass } from "@/components/discussions/post-gate";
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
  BODY_MAX,
  TITLE_MAX,
  TITLE_MIN,
  threadHref,
} from "@/lib/api/discussions";

export function NewThreadForm({ courseId }: { courseId: string }) {
  return (
    <PostGate action="abrir un tema">
      <Form courseId={courseId} />
    </PostGate>
  );
}

function Form({ courseId }: { courseId: string }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setPending(true);
    setError("");
    const { data: created, error } = await api.POST("/api/discussions", {
      body: {
        courseId,
        title: String(data.get("title") ?? ""),
        body: String(data.get("body") ?? ""),
      },
    });
    if (!created) {
      setPending(false);
      setError(apiErrorMessage(error, "No pudimos publicar el tema."));
      return;
    }
    router.push(threadHref(courseId, created.id));
  }

  return (
    <form onSubmit={onSubmit} aria-busy={pending}>
      <FieldGroup>
        <Field>
          <FieldLabel htmlFor="title">Título</FieldLabel>
          <Input
            id="title"
            name="title"
            required
            minLength={TITLE_MIN}
            maxLength={TITLE_MAX}
            placeholder="¿Qué entra en el primer parcial?"
          />
          <FieldDescription>
            Una pregunta o un tema concreto: así otros lo encuentran.
          </FieldDescription>
        </Field>
        <Field>
          <FieldLabel htmlFor="body">Mensaje</FieldLabel>
          <textarea
            id="body"
            name="body"
            required
            maxLength={BODY_MAX}
            rows={6}
            className={textareaClass}
          />
          <FieldDescription>
            Se publica al instante con tu nombre de usuario. No compartas datos
            personales ni copias de exámenes o material del docente.
          </FieldDescription>
        </Field>
        <FormError message={error} />
        <Button type="submit" disabled={pending} className="min-h-11">
          {pending ? "Publicando…" : "Publicar tema"}
        </Button>
      </FieldGroup>
    </form>
  );
}
