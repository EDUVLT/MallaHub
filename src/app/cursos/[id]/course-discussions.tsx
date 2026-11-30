import { MessageSquare, MessageSquarePlus } from "lucide-react";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import {
  fullDate,
  repliesLabel,
  threadHref,
  timeAgo,
} from "@/lib/api/discussions";
import { serverApi } from "@/lib/api/server";
import { cn } from "@/lib/utils";

/** Debates del curso: temas publicados, los más activos primero. */
export async function CourseDiscussions({ courseId }: { courseId: string }) {
  const api = await serverApi();
  const { data, error } = await api.GET("/api/discussions", {
    params: { query: { courseId } },
  });
  const threads = data ?? [];

  return (
    <section aria-labelledby="debates" className="flex flex-col gap-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="flex flex-col gap-1">
          <h2 id="debates" className="scroll-mt-20 font-semibold">
            Debates
          </h2>
          <p className="text-sm text-muted-foreground text-pretty">
            Dudas, consejos y experiencias sobre el curso. Leer es abierto;
            escriben los estudiantes verificados.
          </p>
        </div>
        <Link
          href={`/cursos/${courseId}/debates/nuevo`}
          className={cn(buttonVariants({ variant: "outline" }), "min-h-11")}
        >
          <MessageSquarePlus aria-hidden />
          Nuevo tema
        </Link>
      </div>

      {error ? (
        <p role="alert" className="text-sm text-destructive">
          No pudimos cargar los debates. Inténtalo de nuevo más tarde.
        </p>
      ) : threads.length === 0 ? (
        <p className="rounded-lg border border-dashed p-5 text-sm text-muted-foreground text-pretty">
          Todavía no hay temas. ¿Qué te habría gustado saber antes de llevar
          este curso? Empieza la conversación.
        </p>
      ) : (
        <ul className="flex flex-col divide-y rounded-lg border bg-card">
          {threads.map((t) => (
            <li key={t.id}>
              <Link
                href={threadHref(courseId, t.id)}
                className="flex flex-col gap-1 p-4 transition-colors first:rounded-t-lg last:rounded-b-lg hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                <span className="font-medium leading-snug text-pretty">
                  {t.title}
                </span>
                <span className="line-clamp-2 text-sm text-muted-foreground">
                  {t.excerpt}
                </span>
                <span className="flex flex-wrap items-center gap-x-2 gap-y-0.5 pt-0.5 text-xs text-muted-foreground">
                  <span>{t.author.name}</span>
                  <span aria-hidden>·</span>
                  <span className="inline-flex items-center gap-1">
                    <MessageSquare aria-hidden className="size-3.5" />
                    {repliesLabel(t.replyCount)}
                  </span>
                  <span aria-hidden>·</span>
                  <time
                    dateTime={t.lastActivityAt}
                    title={fullDate(t.lastActivityAt)}
                  >
                    {t.replyCount > 0 ? "Última respuesta " : "Publicado "}
                    {timeAgo(t.lastActivityAt)}
                  </time>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
