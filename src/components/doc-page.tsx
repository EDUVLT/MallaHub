import Link from "next/link";
import type { ReactNode } from "react";

/** Página de texto largo (ayuda, términos, privacidad) con índice. */
export function DocPage({
  eyebrow,
  title,
  intro,
  updated,
  sections,
  related,
  children,
}: {
  eyebrow: string;
  title: string;
  intro: ReactNode;
  /** Fecha de la última actualización, p. ej. "29 de noviembre de 2026". */
  updated?: string;
  /** Índice: id del h2 y su título. */
  sections: [id: string, label: string][];
  related?: [href: string, label: string][];
  children: ReactNode;
}) {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 px-4 py-12">
      <header className="flex flex-col gap-3">
        <p className="eyebrow">{eyebrow}</p>
        <h1 className="text-3xl font-semibold tracking-tight text-balance">
          {title}
        </h1>
        <div className="text-lg text-muted-foreground text-pretty">{intro}</div>
        {updated && (
          <p className="text-sm text-muted-foreground">
            Última actualización: {updated}
          </p>
        )}
      </header>

      <nav
        aria-label="En esta página"
        className="rounded-lg border bg-card p-4 text-sm"
      >
        <p className="font-medium">En esta página</p>
        <ol className="mt-2 grid gap-x-6 gap-y-1 sm:grid-cols-2">
          {sections.map(([id, label], i) => (
            <li key={id}>
              <a
                href={`#${id}`}
                className="inline-flex min-h-8 items-center text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
              >
                {i + 1}. {label}
              </a>
            </li>
          ))}
        </ol>
      </nav>

      <article className="doc">{children}</article>

      {related && (
        <nav
          aria-label="Relacionado"
          className="flex flex-wrap gap-x-4 gap-y-1 border-t pt-6 text-sm"
        >
          {related.map(([href, label]) => (
            <Link
              key={href}
              href={href}
              className="inline-flex min-h-8 items-center underline underline-offset-4 hover:text-foreground"
            >
              {label}
            </Link>
          ))}
        </nav>
      )}
    </main>
  );
}

/** Correo de contacto de EDUVLT (el mismo desde el que salen los códigos). */
export const CONTACT_EMAIL = "eduvolt.org@gmail.com";
