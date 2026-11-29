import Link from "next/link";
import { Suspense } from "react";
import { BrandMark } from "@/components/brand/brand-mark";
import { buttonVariants } from "@/components/ui/button";
import { AccountDeletedNotice } from "./account-deleted-notice";

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col justify-center gap-6 px-4 py-24">
      <Suspense>
        <AccountDeletedNotice />
      </Suspense>
      <BrandMark className="h-12 self-start" />
      <p className="eyebrow">Conocimiento libre, futuro para todos</p>
      <h1 className="text-4xl leading-tight font-semibold tracking-tight sm:text-5xl">
        Tu carrera,{" "}
        <mark className="highlight bg-transparent text-inherit">
          ciclo por ciclo
        </mark>
        .
      </h1>
      <p className="max-w-2xl text-lg text-muted-foreground">
        Mallas curriculares, cursos y recursos académicos organizados por país,
        universidad y carrera. Abiertos para consultar y mantenidos por la
        comunidad, con lo oficial y lo comunitario siempre bien distinguidos.
      </p>
      <div className="flex flex-wrap gap-3">
        <Link href="/universidades" className={buttonVariants({ size: "lg" })}>
          Explorar mallas
        </Link>
        <Link
          href="/registro"
          className={buttonVariants({ size: "lg", variant: "outline" })}
        >
          Crear cuenta
        </Link>
      </div>
    </main>
  );
}
