import type { Metadata } from "next";
import Link from "next/link";
import { CONTACT_EMAIL, DocPage } from "@/components/doc-page";

export const metadata: Metadata = {
  alternates: { canonical: "/ayuda/moderacion" },
  title: "Guía para moderadores",
  description:
    "Guía para moderadores de MallaHub: revisa aportes, aplica criterios de publicación y resuelve reportes de la comunidad.",
};

const SECTIONS: [string, string][] = [
  ["rol", "El rol de moderador"],
  ["panel", "El panel de moderación"],
  ["revisar", "Revisar aportes"],
  ["criterios", "Criterios para aprobar"],
  ["reportes", "Resolver reportes"],
  ["historial", "Historial y restaurar"],
  ["derechos", "Reclamos de derechos de autor"],
  ["buenas-practicas", "Buenas prácticas"],
];

export default function ModerationGuidePage() {
  return (
    <DocPage
      eyebrow="Ayuda · Moderación"
      title="Guía para moderadores"
      intro="Los moderadores cuidan que lo publicado en MallaHub sea útil, legal y respetuoso. Esta guía resume cómo hacerlo y con qué criterios."
      sections={SECTIONS}
      related={[
        ["/ayuda", "Ayuda para estudiantes"],
        ["/terminos", "Términos de uso"],
        ["/moderacion", "Ir al panel de moderación"],
      ]}
    >
      <h2 id="rol">El rol de moderador</h2>
      <p>
        Los roles de moderación, editor de mallas y admin los asigna EDUVLT a
        personas de confianza; no se piden desde la web. Como moderador ves
        información que el resto no ve (quién subió cada aporte y cómo consta el
        permiso de un docente): úsala solo para moderar y no la compartas.
      </p>

      <h2 id="panel">El panel de moderación</h2>
      <p>
        Desde <Link href="/moderacion">Moderación</Link> (también en tu perfil)
        tienes:
      </p>
      <ul>
        <li>
          <strong>Indicadores</strong> de los últimos 30 días: aportes
          pendientes, reportes abiertos, tiempo promedio de revisión y de
          resolución.
        </li>
        <li>
          <strong>Pendientes</strong>: aportes por revisar, los más antiguos
          primero.
        </li>
        <li>
          <strong>Reportes</strong>: avisos abiertos sobre recursos, cursos y
          mallas.
        </li>
        <li>
          <strong>Historial</strong>: todo lo que hizo el equipo, con la opción
          de restaurar recursos retirados.
        </li>
      </ul>

      <h2 id="revisar">Revisar aportes</h2>
      <ol>
        <li>
          Abre el archivo o el enlace y compruébalo de verdad: que abra, que
          corresponda al curso y que su contenido sea el que dice el título.
        </li>
        <li>
          Revisa la procedencia y la licencia que indicó quien lo subió (ver
          criterios abajo).
        </li>
        <li>
          <strong>Aprobar</strong> lo publica en la ficha del curso.{" "}
          <strong>Rechazar</strong> pide un motivo, que verá quien lo subió:
          escríbelo de forma concreta y amable para que pueda corregirlo y
          volver a enviarlo.
        </li>
      </ol>

      <h2 id="criterios">Criterios para aprobar</h2>
      <table>
        <thead>
          <tr>
            <th>Procedencia</th>
            <th>Se aprueba si…</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Lo hice yo</td>
            <td>
              Parece trabajo propio (apuntes, resúmenes, ejercicios resueltos) y
              no copia material ajeno sin citarlo.
            </td>
          </tr>
          <tr>
            <td>De otra persona, con licencia abierta</td>
            <td>
              Indica autor y fuente, y la licencia coincide con la del original
              (Creative Commons o similar).
            </td>
          </tr>
          <tr>
            <td>Documento oficial</td>
            <td>
              Es el sílabo que entrega la universidad y dice de dónde salió.
            </td>
          </tr>
          <tr>
            <td>Material del docente</td>
            <td>
              La evidencia del permiso es creíble y concreta (por ejemplo,
              «correo del 12/03 en el que autoriza compartir las diapositivas»).
              Ante la duda, rechaza pidiendo más detalle.
            </td>
          </tr>
        </tbody>
      </table>
      <p>Rechaza siempre:</p>
      <ul>
        <li>
          Libros, artículos o material de pago sin licencia que permita
          compartirlo.
        </li>
        <li>
          Evaluaciones que se estén tomando en el ciclo actual, o con indicación
          de confidencialidad.
        </li>
        <li>
          Documentos con datos personales de terceros: nombres con notas, DNI,
          códigos de alumno, correos o teléfonos. Si solo es un detalle, pide
          que lo tachen y lo vuelvan a enviar.
        </li>
        <li>Spam, publicidad, contenido ofensivo o archivos sospechosos.</li>
      </ul>

      <h2 id="reportes">Resolver reportes</h2>
      <p>
        Cada reporte indica el motivo (derechos de autor, datos personales,
        información incorrecta, archivo roto, contenido inapropiado u otro) y
        cuántos reportes abiertos hay sobre lo mismo. Al resolverlo eliges:
      </p>
      <ul>
        <li>
          <strong>Retirar recurso</strong>: deja de estar visible. Úsalo ante
          infracciones de derechos, datos personales o contenido inapropiado.
        </li>
        <li>
          <strong>Marcar como corregido</strong>: el problema ya se arregló (por
          ejemplo, se corrigió un dato de la malla).
        </li>
        <li>
          <strong>Descartar</strong>: el reporte no tiene fundamento.
        </li>
      </ul>
      <p>
        La resolución también cierra los demás reportes abiertos sobre lo mismo.
        Los errores en mallas y cursos los corrige un editor de mallas o un
        admin.
      </p>

      <h2 id="historial">Historial y restaurar</h2>
      <p>
        El historial registra cada aprobación, rechazo, retiro y restauración,
        con quién la hizo. Si un recurso se retiró por error, se puede{" "}
        <strong>restaurar</strong> desde ahí.
      </p>

      <h2 id="derechos">Reclamos de derechos de autor</h2>
      <p>
        Si quien reporta dice ser el autor o titular (o escribe a{" "}
        <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>), retira el
        recurso mientras se aclara: es preferible retirar de más que mantener
        algo publicado sin permiso. Si quien lo subió demuestra que tenía
        derecho a compartirlo, se puede restaurar.
      </p>

      <h2 id="buenas-practicas">Buenas prácticas</h2>
      <ul>
        <li>No revises tus propios aportes: deja que lo haga otra persona.</li>
        <li>
          Revisa primero lo más antiguo; el objetivo es responder en menos de
          una semana.
        </li>
        <li>Ante la duda, consulta con el equipo antes de aprobar.</li>
        <li>
          Lo que ves como moderador es confidencial: no compartas datos de
          quienes aportan o reportan.
        </li>
      </ul>
    </DocPage>
  );
}
