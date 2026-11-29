import { buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

/**
 * Buscador del explorador. Es un formulario GET a /buscar: funciona sin JavaScript y cada
 * búsqueda tiene su propia URL (se puede compartir o volver atrás).
 */
export function SearchForm({ defaultValue }: { defaultValue?: string }) {
  return (
    <search className="w-full max-w-xl">
      <form action="/buscar" className="flex gap-2">
        <label htmlFor="q" className="sr-only">
          Buscar universidades, carreras o cursos
        </label>
        <Input
          id="q"
          name="q"
          type="search"
          required
          minLength={2}
          maxLength={80}
          defaultValue={defaultValue}
          placeholder="Universidad, carrera o curso (p. ej. Programación II)"
          className="h-10"
        />
        <button type="submit" className={buttonVariants({ size: "lg" })}>
          Buscar
        </button>
      </form>
    </search>
  );
}
