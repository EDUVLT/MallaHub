import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col justify-center gap-4 px-4 py-24">
      <p className="text-sm font-medium text-muted-foreground">EDUVLT</p>
      <h1 className="text-4xl font-semibold tracking-tight">MallaHub</h1>
      <p className="text-lg text-muted-foreground">
        Mallas curriculares, cursos y recursos académicos organizados por país,
        universidad y carrera, mantenidos por la comunidad.
      </p>
      <Link
        href="/universidades"
        className={buttonVariants({ className: "self-start" })}
      >
        Explorar mallas
      </Link>
    </main>
  );
}
