import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PostMeta } from "@/components/discussions/post-meta";
import { JsonLd } from "@/components/json-ld";
import { ReportButton } from "@/components/moderation/report-button";
import { LoadingSwap } from "@/components/motion/transitions";
import { repliesLabel } from "@/lib/api/discussions";
import { getThread } from "@/lib/api/seo";
import { clip, SITE_URL } from "@/lib/site";
import { DeletePostButton, MineProvider, ReplyForm } from "./thread-client";

export async function generateMetadata({
  params,
}: PageProps<"/cursos/[id]/debates/[hilo]">): Promise<Metadata> {
  const { id, hilo } = await params;
  const { data, response } = await getThread(hilo);
  if (response.status === 404 || (data && data.course.id !== id)) notFound();
  if (!data) return { title: "Debate" };
  const description = clip(data.body, 155);
  return {
    title: data.title,
    description,
    alternates: { canonical: `/cursos/${id}/debates/${hilo}` },
    openGraph: {
      title: data.title,
      description,
      type: "article",
      siteName: "MallaHub",
      locale: "es_PE",
    },
  };
}

export default function ThreadPage({
  params,
}: PageProps<"/cursos/[id]/debates/[hilo]">) {
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-8 px-4 py-12">
      <LoadingSwap>
        <Thread params={params} />
      </LoadingSwap>
    </main>
  );
}

async function Thread({
  params,
}: Pick<PageProps<"/cursos/[id]/debates/[hilo]">, "params">) {
  const { id: courseId, hilo } = await params;
  const { data: t, response } = await getThread(hilo);
  if (response.status === 404 || (t && t.course.id !== courseId)) notFound();
  if (!t) {
    return (
      <p role="alert" className="text-destructive">
        No pudimos cargar el tema. Inténtalo de nuevo más tarde.
      </p>
    );
  }
  const visible = t.replies.filter((r) => r.status === "visible").length;

  return (
    <MineProvider
      threadId={t.id}
      revision={t.replies.map((r) => `${r.id}:${r.status}`).join()}
    >
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "DiscussionForumPosting",
          headline: t.title,
          text: t.body,
          datePublished: t.createdAt,
          url: `${SITE_URL}/cursos/${courseId}/debates/${hilo}`,
        }}
      />
      <article aria-labelledby="tema" className="flex flex-col gap-4">
        <Link
          href={`/cursos/${courseId}#debates`}
          className="tap -ml-1 inline-flex items-center gap-1.5 self-start rounded-md px-1 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft aria-hidden className="size-4" />
          Debates de {t.course.code ? `${t.course.code} · ` : ""}
          {t.course.name}
        </Link>
        <h1
          id="tema"
          className="text-2xl font-semibold tracking-tight text-balance"
        >
          {t.title}
        </h1>
        <PostMeta author={t.author} createdAt={t.createdAt} />
        <p className="whitespace-pre-wrap break-words text-pretty">{t.body}</p>
        <div className="-ml-2 flex flex-wrap items-center gap-1">
          <ReportButton targetType="thread" targetId={t.id} label={t.title} />
          <DeletePostButton kind="thread" id={t.id} courseId={courseId} />
        </div>
      </article>

      <section aria-labelledby="respuestas" className="flex flex-col gap-4">
        <h2 id="respuestas" className="font-semibold">
          {repliesLabel(visible)}
        </h2>
        {t.replies.length > 0 && (
          <ol className="flex flex-col gap-3">
            {t.replies.map((r) =>
              r.body && r.author ? (
                <li
                  key={r.id}
                  id={`r-${r.id}`}
                  className="flex scroll-mt-20 flex-col gap-2 rounded-lg border bg-card p-4 target:border-highlight"
                >
                  <PostMeta author={r.author} createdAt={r.createdAt} />
                  <p className="whitespace-pre-wrap break-words text-sm text-pretty">
                    {r.body}
                  </p>
                  <div className="-ml-2 flex flex-wrap items-center gap-1">
                    <ReportButton
                      targetType="reply"
                      targetId={r.id}
                      label={`Respuesta de ${r.author.name}`}
                    />
                    <DeletePostButton
                      kind="reply"
                      id={r.id}
                      courseId={courseId}
                    />
                  </div>
                </li>
              ) : (
                <li
                  key={r.id}
                  id={`r-${r.id}`}
                  className="rounded-lg border border-dashed px-4 py-3 text-sm text-muted-foreground"
                >
                  {r.status === "removed"
                    ? "Respuesta retirada por moderación."
                    : "Respuesta borrada por su autor."}
                </li>
              ),
            )}
          </ol>
        )}
        <ReplyForm threadId={t.id} />
      </section>
    </MineProvider>
  );
}
