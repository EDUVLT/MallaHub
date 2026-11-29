"use client";

import { Download, Eye, X } from "lucide-react";
import type { PDFDocumentProxy } from "pdfjs-dist";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { apiErrorMessage } from "@/lib/api/academic";
import { api } from "@/lib/api/client";
import { downloadHref } from "@/lib/api/resources";
import { cn } from "@/lib/utils";

/** Páginas que se preparan como máximo: la vista previa no reemplaza la descarga. */
const MAX_PAGES = 40;

type Loaded =
  | { kind: "image"; url: string }
  | { kind: "pdf"; doc: PDFDocumentProxy };

/**
 * Botón «Vista previa» y su diálogo. PDF con PDF.js (un <iframe> no muestra PDF en Android
 * y la API no se deja enmarcar) e imágenes con <img>. La API entrega un enlace firmado que
 * vence en minutos, así que se pide al abrir, no al cargar la página.
 */
export function ResourcePreview({
  id,
  title,
  className,
}: {
  id: string;
  title: string;
  className?: string;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => {
          dialog.current?.showModal();
          setOpen(true);
        }}
        className={className}
      >
        <Eye aria-hidden className="size-4" />
        Vista previa
        <span className="sr-only"> de {title}</span>
      </button>
      {/* biome-ignore lint/a11y/useKeyWithClickEvents: el clic en el fondo es solo un atajo de ratón; Esc ya cierra el <dialog> */}
      <dialog
        ref={dialog}
        aria-label={`Vista previa: ${title}`}
        onClose={() => setOpen(false)}
        // Clic en el fondo (fuera del contenido) cierra.
        onClick={(e) => e.target === e.currentTarget && dialog.current?.close()}
        className="m-auto h-dvh max-h-dvh w-full max-w-full bg-background p-0 text-foreground backdrop:bg-black/60 sm:h-[90dvh] sm:max-h-[90dvh] sm:w-[min(56rem,92vw)] sm:rounded-xl sm:border open:animate-in open:fade-in-0 open:zoom-in-95"
      >
        <div className="flex h-full flex-col">
          <header className="flex items-center justify-between gap-3 border-b px-4 py-2">
            <p className="truncate font-medium text-sm">{title}</p>
            <div className="flex shrink-0 gap-1">
              <a
                href={downloadHref(id)}
                className="inline-flex min-h-11 items-center gap-1.5 rounded-lg px-3 text-sm font-medium hover:bg-muted focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                <Download aria-hidden className="size-4" />
                <span className="max-sm:sr-only">Descargar</span>
              </a>
              <Button
                variant="ghost"
                onClick={() => dialog.current?.close()}
                className="min-h-11 min-w-11"
                aria-label="Cerrar vista previa"
              >
                <X aria-hidden />
              </Button>
            </div>
          </header>
          <div className="min-h-0 flex-1 overflow-y-auto bg-muted/40">
            {open && <PreviewBody id={id} title={title} />}
          </div>
        </div>
      </dialog>
    </>
  );
}

function PreviewBody({ id, title }: { id: string; title: string }) {
  const [loaded, setLoaded] = useState<Loaded | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    let task: { destroy: () => Promise<void> } | null = null;

    (async () => {
      const { data, error } = await api.GET("/api/resources/{id}/preview", {
        params: { path: { id } },
      });
      if (!data) {
        throw new Error(
          apiErrorMessage(error, "No pudimos abrir la vista previa."),
        );
      }
      if (data.contentType.startsWith("image/")) {
        if (!cancelled) setLoaded({ kind: "image", url: data.url });
        return;
      }
      // PDF.js solo se descarga cuando alguien abre una vista previa.
      const pdfjs = await import("pdfjs-dist");
      pdfjs.GlobalWorkerOptions.workerSrc = new URL(
        "pdfjs-dist/build/pdf.worker.min.mjs",
        import.meta.url,
      ).toString();
      const loading = pdfjs.getDocument({ url: data.url });
      task = loading;
      const doc = await loading.promise;
      if (!cancelled) setLoaded({ kind: "pdf", doc });
    })().catch((e: unknown) => {
      if (!cancelled) {
        setError(
          e instanceof Error && e.message
            ? e.message
            : "No pudimos abrir la vista previa.",
        );
      }
    });

    return () => {
      cancelled = true;
      void task?.destroy();
    };
  }, [id]);

  if (error) {
    return (
      <p role="alert" className="p-6 text-sm text-destructive">
        {error} Puedes descargarlo con el botón de arriba.
      </p>
    );
  }
  if (!loaded) {
    return (
      <p className="p-6 text-sm text-muted-foreground" aria-live="polite">
        Abriendo…
      </p>
    );
  }
  if (loaded.kind === "image") {
    return (
      // biome-ignore lint/performance/noImgElement: enlace firmado de otro origen que vence en minutos; next/image no aplica
      <img
        src={loaded.url}
        alt={title}
        className="mx-auto block h-auto max-w-full p-4"
      />
    );
  }

  const pages = Math.min(loaded.doc.numPages, MAX_PAGES);
  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-4 p-3 sm:p-6">
      {Array.from({ length: pages }, (_, i) => (
        <PdfPage
          // biome-ignore lint/suspicious/noArrayIndexKey: el número de página es la identidad
          key={i}
          doc={loaded.doc}
          number={i + 1}
          total={loaded.doc.numPages}
        />
      ))}
      {loaded.doc.numPages > MAX_PAGES && (
        <p className="pb-4 text-center text-sm text-muted-foreground">
          Se muestran las primeras {MAX_PAGES} de {loaded.doc.numPages} páginas.
          Descárgalo para verlo completo.
        </p>
      )}
    </div>
  );
}

/** Una página: se dibuja cuando está por entrar en pantalla. */
function PdfPage({
  doc,
  number,
  total,
}: {
  doc: PDFDocumentProxy;
  number: number;
  total: number;
}) {
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [ratio, setRatio] = useState(Math.SQRT2); // proporción A4 hasta conocer la página
  const [drawn, setDrawn] = useState(false);

  useEffect(() => {
    const target = box.current;
    if (!target) return;
    let task: { cancel: () => void } | null = null;
    const observer = new IntersectionObserver(
      async ([entry]) => {
        if (!entry?.isIntersecting || task) return;
        observer.disconnect();
        const page = await doc.getPage(number);
        const base = page.getViewport({ scale: 1 });
        setRatio(base.height / base.width);
        const width = target.clientWidth;
        const viewport = page.getViewport({
          scale: (width / base.width) * Math.min(window.devicePixelRatio, 2),
        });
        const el = canvas.current;
        if (!el) return;
        el.width = viewport.width;
        el.height = viewport.height;
        const render = page.render({ canvas: el, viewport });
        task = render;
        await render.promise.catch(() => {});
        setDrawn(true);
      },
      { rootMargin: "600px 0px" },
    );
    observer.observe(target);
    return () => {
      observer.disconnect();
      task?.cancel();
    };
  }, [doc, number]);

  return (
    <div
      ref={box}
      className="relative w-full overflow-hidden rounded-sm bg-white shadow-sm"
      style={{ aspectRatio: `1 / ${ratio}` }}
    >
      <canvas
        ref={canvas}
        role="img"
        aria-label={`Página ${number} de ${total}`}
        className={cn(
          "block h-full w-full transition-opacity duration-200",
          drawn ? "opacity-100" : "opacity-0",
        )}
      />
    </div>
  );
}
