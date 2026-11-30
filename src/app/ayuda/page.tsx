import type { Metadata } from "next";
import Link from "next/link";
import { CONTACT_EMAIL, DocPage } from "@/components/doc-page";
import { requestCurriculumHref } from "@/components/missing-curriculum";

export const metadata: Metadata = {
  alternates: { canonical: "/ayuda" },
  title: "Ayuda",
  description:
    "Aprende a explorar mallas y cursos, aportar recursos, reportar problemas e importar o sincronizar tu avance académico en MallaHub.",
};

const SECTIONS: [string, string][] = [
  ["explorar", "Explorar mallas y cursos"],
  ["nueva-malla", "Si tu malla no está"],
  ["cuenta", "Tu cuenta"],
  ["recursos", "Descargar y aportar recursos"],
  ["reportar", "Reportar un problema"],
  ["avance", "Llevar tu avance"],
  ["importar", "Importar tu historial de UTEC"],
  ["sincronizar", "Sincronizar entre dispositivos"],
  ["contacto", "Contacto"],
];

export default function HelpPage() {
  return (
    <DocPage
      eyebrow="Ayuda"
      title="Cómo usar MallaHub"
      intro="Todo lo que puedes hacer en MallaHub, paso a paso. Para consultar mallas y recursos no necesitas cuenta."
      sections={SECTIONS}
      related={[
        ["/ayuda/moderacion", "Guía para moderadores"],
        ["/terminos", "Términos de uso"],
        ["/privacidad", "Política de privacidad"],
      ]}
    >
      <h2 id="explorar">Explorar mallas y cursos</h2>
      <p>
        En <Link href="/universidades">Explorar mallas</Link> eliges
        universidad, carrera y malla (el plan de estudios de un año). La malla
        muestra los cursos ciclo por ciclo; al tocar un curso ves sus
        prerrequisitos, lo que desbloquea y un enlace a su ficha, donde están
        sus recursos.
      </p>
      <p>
        También puedes <Link href="/buscar">buscar</Link> por nombre o código de
        curso.
      </p>
      <p>
        MallaHub no es un sitio oficial de ninguna universidad. Las mallas se
        transcriben de documentos públicos y pueden quedar desactualizadas: ante
        cualquier duda, manda lo que diga tu universidad.
      </p>

      <h2 id="nueva-malla">Si tu malla no está</h2>
      <p>Hay dos caminos, según cuánto quieras involucrarte:</p>
      <ul>
        <li>
          <strong>Pedirla.</strong>{" "}
          <a href={requestCurriculumHref()}>Escríbenos</a> con la universidad,
          la carrera y el año de la malla. Si tienes el enlace al documento
          oficial, inclúyelo.
        </li>
        <li>
          <strong>Ayudar a transcribirla.</strong> Abre un issue con la
          plantilla{" "}
          <a href="https://github.com/eduvlt/MallaHub-backend/issues/new?template=nueva-malla.yml">
            Nueva malla
          </a>{" "}
          en GitHub. Desde ahí puedes hacer un fork y abrir un PR con el archivo
          de la malla (en <code>data/curricula/</code> hay un ejemplo), o dejar
          los cursos en el issue para que el equipo haga el PR.
        </li>
      </ul>
      <p>
        Solo se publica el plan de estudios: nunca notas ni datos personales.
      </p>

      <h2 id="cuenta">Tu cuenta</h2>
      <ul>
        <li>
          <Link href="/registro">Crea una cuenta</Link> con tu nombre, un nombre
          de usuario, tu correo y una contraseña. Te llega un código de 6
          dígitos para confirmar el correo.
        </li>
        <li>
          Si te registras con tu correo institucional (por ahora,{" "}
          <code>@utec.edu.pe</code>), quedas como{" "}
          <strong>estudiante verificado</strong> y puedes aportar recursos.
        </li>
        <li>
          ¿Olvidaste tu contraseña? Usa{" "}
          <Link href="/recuperar">Recuperar contraseña</Link>: te enviamos un
          código al correo.
        </li>
        <li>
          En <Link href="/perfil">Mi perfil</Link> puedes cambiar tu nombre de
          usuario, ver tus planes y aportes, y eliminar tu cuenta.
        </li>
      </ul>

      <h2 id="recursos">Descargar y aportar recursos</h2>
      <p>
        Cada curso tiene recursos: sílabos, apuntes, diapositivas, ejercicios,
        exámenes pasados, proyectos, bibliografía y enlaces. Cada uno indica su
        autor, su licencia y si es oficial (de la universidad) o de la
        comunidad.
      </p>
      <h3>Para aportar</h3>
      <ol>
        <li>
          Entra a la ficha del curso y toca <strong>Aportar recurso</strong>{" "}
          (necesitas ser estudiante verificado).
        </li>
        <li>
          Indica de dónde viene el material:
          <ul>
            <li>
              <strong>Lo hice yo</strong>: tus apuntes, resúmenes o ejercicios.
              Eliges con qué licencia Creative Commons lo compartes.
            </li>
            <li>
              <strong>De otra persona, con licencia abierta</strong>: indica
              autor, fuente y la misma licencia del original.
            </li>
            <li>
              <strong>Documento oficial del curso</strong>: el sílabo que
              entrega la universidad.
            </li>
            <li>
              <strong>Material del docente</strong>: solo con su permiso, y
              cuentas cómo lo confirmaste (esto solo lo ven los moderadores).
            </li>
          </ul>
        </li>
        <li>
          Sube el archivo o pega el enlace. Queda <strong>pendiente</strong>{" "}
          hasta que un moderador lo revise; lo sigues en{" "}
          <Link href="/perfil">Mi perfil → Mis aportes</Link>.
        </li>
      </ol>
      <p>
        No subas material sin permiso de su autor, evaluaciones que aún se estén
        tomando ni documentos con datos personales de otras personas. Lo
        detallan los <Link href="/terminos#aportes">Términos de uso</Link>.
      </p>

      <h2 id="reportar">Reportar un problema</h2>
      <p>
        En cada recurso, curso y malla hay un botón <strong>Reportar</strong>,
        que funciona aunque no tengas cuenta. Úsalo si algo infringe derechos de
        autor, incluye datos personales, tiene información incorrecta, el
        archivo no abre o es spam. Un moderador lo revisa y puede retirar el
        recurso o corregir la información.
      </p>

      <h2 id="avance">Llevar tu avance</h2>
      <p>
        En la página de tu malla, la sección <strong>Mi avance</strong> te deja
        marcar cada curso:
      </p>
      <ul>
        <li>
          <strong>Estado</strong>: pendiente, en curso, completado o
          desaprobado.
        </li>
        <li>
          <strong>Período</strong>: año y etapa (Verano, Ciclo 1 o Ciclo 2),
          como en tu historial: <code>2026-0</code> es el verano de 2026.
        </li>
        <li>
          <strong>Veces matriculado</strong>: 1.ª vez, 2.ª (bica) o 3.ª (trica).
          Un curso desaprobado vuelve a «Puedes llevar ahora» con la etiqueta de
          su próxima matrícula.
        </li>
      </ul>
      <p>
        Si marcas un curso como completado o en curso, sus prerrequisitos se
        marcan como completados (ya los aprobaste, aunque fuera en otro ciclo).
        Te avisamos cuáles y puedes <strong>deshacerlo</strong>. También puedes
        completar un ciclo entero con un botón.
      </p>
      <p>
        Debajo de la malla ves los cursos que ya puedes llevar y tus cursos
        agrupados por período, con sus créditos.
      </p>

      <h2 id="importar">Importar tu historial de UTEC</h2>
      <ol>
        <li>
          En el <strong>Sistema académico</strong> de UTEC entra a{" "}
          <strong>Mi avance académico</strong> → pestaña{" "}
          <strong>Historial académico</strong> y descarga el Excel con su ícono.
        </li>
        <li>
          En tu malla en MallaHub, toca <strong>Importar historial UTEC</strong>{" "}
          y elige el archivo.
        </li>
        <li>
          Revisa la vista previa (aprobados, en curso, desaprobados, bicas y
          tricas, electivos) y confirma. Puedes deshacerlo.
        </li>
      </ol>
      <p>
        El archivo <strong>se lee en tu navegador y no se sube</strong> a
        MallaHub. Tampoco guardamos tus notas: solo si aprobaste (11 o más),
        llevas o desaprobaste cada curso, su período y las veces matriculado.
      </p>

      <h2 id="sincronizar">Sincronizar entre dispositivos</h2>
      <p>
        Tu avance se guarda <strong>solo en este navegador</strong>, aunque
        tengas cuenta. Si quieres verlo en tu celular y tu laptop, inicia sesión
        y toca <strong>Sincronizar con mi cuenta</strong>: desde ese momento se
        guarda también en tu cuenta.
      </p>
      <ul>
        <li>
          Si este dispositivo y tu cuenta tienen versiones distintas, te
          preguntamos cuál conservar. Nunca mezclamos las dos.
        </li>
        <li>
          Sin conexión puedes seguir marcando; se sube cuando vuelve internet.
        </li>
        <li>
          <strong>Dejar de sincronizar</strong> borra el plan de tu cuenta; la
          copia de este dispositivo se queda.
        </li>
      </ul>

      <h2 id="contacto">Contacto</h2>
      <p>
        ¿Algo no funciona o tienes una sugerencia? Escríbenos a{" "}
        <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>. MallaHub es
        software libre: también puedes abrir un issue en{" "}
        <a href="https://github.com/eduvlt/MallaHub">GitHub</a>.
      </p>
    </DocPage>
  );
}
