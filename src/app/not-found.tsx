import type { Metadata } from "next";
import Link from "next/link";
import { SearchForm } from "@/components/search-form";
import { buttonVariants } from "@/components/ui/button";

export const metadata: Metadata = { title: "Página no encontrada · MallaHub" };

/** 404 de todo el sitio, incluidas mallas, cursos y recursos que no existen o se retiraron. */
export default function NotFound() {
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-6 px-4 py-16">
      <div className="flex flex-col gap-2">
        <p className="eyebrow">Error 404</p>
        <h1 className="text-3xl font-semibold tracking-tight">
          No encontramos esa página
        </h1>
        <p className="text-muted-foreground">
          Puede que el enlace esté mal escrito o que la malla o el recurso ya no
          estén publicados. Busca lo que necesitas:
        </p>
      </div>
      <SearchForm />
      <div className="flex flex-wrap gap-3">
        <Link href="/universidades" className={buttonVariants()}>
          Explorar mallas
        </Link>
        <Link href="/" className={buttonVariants({ variant: "ghost" })}>
          Ir al inicio
        </Link>
      </div>
    </main>
  );
}
