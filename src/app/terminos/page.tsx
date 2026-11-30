import type { Metadata } from "next";
import Link from "next/link";
import { CONTACT_EMAIL, DocPage } from "@/components/doc-page";

export const metadata: Metadata = {
  alternates: { canonical: "/terminos" },
  title: "Términos de uso",
  description:
    "Consulta las condiciones de uso de MallaHub, las reglas para compartir recursos académicos y las responsabilidades de quienes participan.",
};

const SECTIONS: [string, string][] = [
  ["servicio", "Qué es MallaHub"],
  ["cuenta", "Tu cuenta"],
  ["aportes", "Aportar recursos"],
  ["licencias", "Licencias del contenido"],
  ["prohibido", "Lo que no está permitido"],
  ["moderacion", "Moderación y retiro"],
  ["reclamos", "Reclamos de derechos de autor"],
  ["planificador", "Planificador e importación"],
  ["software", "Software libre"],
  ["responsabilidad", "Responsabilidad"],
  ["cambios", "Cambios y ley aplicable"],
];

export default function TermsPage() {
  return (
    <DocPage
      eyebrow="Legal"
      title="Términos de uso"
      intro={
        <>
          MallaHub es una iniciativa de EDUVLT. Al usar el sitio o crear una
          cuenta aceptas estos términos. Cómo tratamos tus datos está en la{" "}
          <Link href="/privacidad" className="underline underline-offset-4">
            Política de privacidad
          </Link>
          .
        </>
      }
      updated="29 de noviembre de 2026"
      sections={SECTIONS}
      related={[
        ["/privacidad", "Política de privacidad"],
        ["/ayuda", "Ayuda"],
      ]}
    >
      <h2 id="servicio">1. Qué es MallaHub</h2>
      <p>
        MallaHub organiza mallas curriculares, cursos y recursos académicos
        aportados por la comunidad, y ofrece un planificador personal. Es
        gratuito y se ofrece «tal cual», sin garantía de disponibilidad
        continua.
      </p>
      <p>
        <strong>
          MallaHub no es un sitio oficial ni está afiliado a ninguna
          universidad.
        </strong>{" "}
        Las mallas se transcriben de información pública y pueden contener
        errores o quedar desactualizadas. Para trámites, matrícula o requisitos
        de graduación, manda siempre lo que indique tu universidad.
      </p>

      <h2 id="cuenta">2. Tu cuenta</h2>
      <ul>
        <li>
          Para consultar no necesitas cuenta. Para aportar, reportar con tu
          nombre o sincronizar tu avance, sí.
        </li>
        <li>
          Debes tener al menos 14 años. Usa datos reales y una sola cuenta por
          persona.
        </li>
        <li>
          Eres responsable de lo que se haga con tu cuenta: no compartas tu
          contraseña. Si crees que alguien entró a ella, cámbiala y escríbenos.
        </li>
        <li>
          La verificación como estudiante depende de tu correo institucional; no
          la uses para hacerte pasar por otra persona.
        </li>
        <li>
          Puedes eliminar tu cuenta cuando quieras desde{" "}
          <Link href="/perfil">Mi perfil</Link>.
        </li>
      </ul>

      <h2 id="aportes">3. Aportar recursos</h2>
      <p>Al aportar un recurso declaras que:</p>
      <ul>
        <li>
          Es tuyo, o tienes derecho a compartirlo: tiene una licencia abierta
          que lo permite, es un documento institucional de acceso para los
          estudiantes del curso (como el sílabo) o cuentas con el permiso de su
          autor (por ejemplo, el docente).
        </li>
        <li>
          La información que das sobre su autor, fuente, licencia y permiso es
          verdadera.
        </li>
        <li>No incluye datos personales de otras personas.</li>
      </ul>
      <p>
        Conservas los derechos sobre lo que creaste. Al publicarlo nos
        autorizas, sin costo, a alojarlo, mostrarlo y distribuirlo en MallaHub
        bajo la licencia que elegiste, y a hacer las copias técnicas necesarias
        (por ejemplo, backups).
      </p>

      <h2 id="licencias">4. Licencias del contenido</h2>
      <p>
        Cada recurso muestra su licencia (Creative Commons, documento
        institucional o permiso del docente). Para reutilizarlo fuera de
        MallaHub, respeta esa licencia y cita al autor. Las licencias Creative
        Commons no se pueden revocar para las copias ya compartidas; por eso, si
        eliminas tu cuenta, tus aportes publicados se mantienen sin tu nombre
        (puedes pedir antes que los retiremos).
      </p>

      <h2 id="prohibido">5. Lo que no está permitido</h2>
      <ul>
        <li>
          Subir libros, artículos u otro material protegido sin permiso de su
          titular.
        </li>
        <li>
          Subir evaluaciones que se estén tomando o que la universidad o el
          docente hayan marcado como confidenciales, o usar MallaHub para
          cometer plagio o fraude académico.
        </li>
        <li>
          Publicar datos personales de terceros (notas, DNI, códigos de alumno,
          correos, teléfonos, fotos).
        </li>
        <li>
          Contenido ofensivo, discriminatorio o ilegal, spam o publicidad.
        </li>
        <li>
          Archivos con malware, o intentar vulnerar, sobrecargar o extraer
          masivamente el servicio.
        </li>
        <li>Hacerse pasar por otra persona o institución.</li>
      </ul>

      <h2 id="moderacion">6. Moderación y retiro</h2>
      <p>
        Los aportes se publican después de que un moderador los revisa. Podemos
        rechazar o retirar contenido que incumpla estos términos y, ante
        infracciones graves o repetidas, suspender la cuenta. Cualquiera puede
        reportar un recurso, curso o malla con el botón{" "}
        <strong>Reportar</strong>.
      </p>

      <h2 id="reclamos">7. Reclamos de derechos de autor</h2>
      <p>
        Si eres titular de un contenido publicado sin tu permiso, usa{" "}
        <strong>Reportar → Infringe derechos de autor</strong> en el recurso o
        escribe a <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>{" "}
        indicando el enlace y por qué te pertenece. Lo retiramos mientras se
        revisa.
      </p>

      <h2 id="planificador">8. Planificador e importación</h2>
      <p>
        El planificador es una ayuda para organizarte: no reemplaza tu historial
        oficial ni confirma que cumplas requisitos. La importación del historial
        de UTEC interpreta el archivo en tu navegador y puede equivocarse si el
        formato cambia; revisa la vista previa antes de aplicarla.
      </p>

      <h2 id="software">9. Software libre</h2>
      <p>
        El código de MallaHub es software libre bajo la licencia AGPL-3.0 y está
        publicado en <a href="https://github.com/eduvlt/MallaHub">GitHub</a>{" "}
        (web) y <a href="https://github.com/eduvlt/MallaHub-backend">GitHub</a>{" "}
        (API). Esa licencia cubre el código, no los recursos aportados, que
        tienen la suya. Los nombres y logos de EDUVLT y MallaHub no se pueden
        usar para presentar otro servicio como si fuera el nuestro.
      </p>

      <h2 id="responsabilidad">10. Responsabilidad</h2>
      <p>
        Los recursos los aportan los usuarios y son responsabilidad de quien los
        sube. Hacemos un esfuerzo razonable por revisarlos y corregir errores,
        pero no garantizamos que todo el contenido sea exacto, completo o esté
        disponible siempre. En la medida que la ley lo permita, EDUVLT no
        responde por daños derivados del uso de la información o los recursos
        publicados.
      </p>

      <h2 id="cambios">11. Cambios y ley aplicable</h2>
      <p>
        Podemos actualizar estos términos; la fecha de arriba indica la última
        versión y, si el cambio es importante, lo avisaremos en el sitio. Se
        rigen por las leyes de la República del Perú. Para consultas:{" "}
        <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
      </p>
    </DocPage>
  );
}
