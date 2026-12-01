import type { Metadata } from "next";
import Link from "next/link";
import { CONTACT_EMAIL, DocPage } from "@/components/doc-page";

export const metadata: Metadata = {
  alternates: { canonical: "/privacidad" },
  title: "Política de privacidad",
  description:
    "Conoce qué datos guarda MallaHub, cómo se usan y comparten, y cómo puedes ejercer tus derechos o eliminar tu cuenta.",
};

const SECTIONS: [string, string][] = [
  ["responsable", "Quién es responsable"],
  ["datos", "Qué datos guardamos y para qué"],
  ["avance", "Tu avance académico"],
  ["publico", "Qué es público"],
  ["cookies", "Cookies y almacenamiento local"],
  ["proveedores", "Dónde se guardan"],
  ["conservacion", "Cuánto tiempo"],
  ["seguridad", "Seguridad"],
  ["derechos", "Tus derechos"],
  ["cambios", "Cambios"],
];

export default function PrivacyPage() {
  return (
    <DocPage
      eyebrow="Legal"
      title="Política de privacidad"
      intro="Guardamos lo mínimo necesario para que MallaHub funcione. No vendemos tus datos, no mostramos publicidad y no usamos herramientas de rastreo."
      updated="30 de noviembre de 2026"
      sections={SECTIONS}
      related={[
        ["/terminos", "Términos de uso"],
        ["/ayuda", "Ayuda"],
      ]}
    >
      <h2 id="responsable">1. Quién es responsable</h2>
      <p>
        El responsable de tus datos es <strong>EDUVLT</strong>, que impulsa
        MallaHub. Para cualquier consulta sobre privacidad escribe a{" "}
        <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>. Tratamos tus
        datos conforme a la Ley N.º 29733, Ley de Protección de Datos Personales
        del Perú, y su reglamento.
      </p>

      <h2 id="datos">2. Qué datos guardamos y para qué</h2>
      <table>
        <thead>
          <tr>
            <th>Datos</th>
            <th>Para qué</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>
              Nombre, nombre de usuario, correo y contraseña (guardada cifrada
              con un hash; nadie puede leerla)
            </td>
            <td>Crear tu cuenta e iniciar sesión.</td>
          </tr>
          <tr>
            <td>Códigos de verificación enviados a tu correo</td>
            <td>
              Confirmar tu correo y recuperar tu contraseña. Vencen en 10
              minutos.
            </td>
          </tr>
          <tr>
            <td>Dominio de tu correo institucional</td>
            <td>Verificarte como estudiante de tu universidad.</td>
          </tr>
          <tr>
            <td>Sesiones: dirección IP y navegador</td>
            <td>
              Mantener tu sesión abierta, limitar intentos de acceso y prevenir
              abusos.
            </td>
          </tr>
          <tr>
            <td>
              Recursos que aportas: archivo o enlace, título, descripción,
              autor, fuente, licencia, malla asociada si la elegiste y, si es
              material del docente, cómo consta su permiso
            </td>
            <td>Revisarlos y publicarlos.</td>
          </tr>
          <tr>
            <td>
              Reportes: motivo, detalle y, si reportas sin cuenta, el correo que
              dejes de forma opcional
            </td>
            <td>Resolverlos y, si hace falta, contactarte.</td>
          </tr>
          <tr>
            <td>Acciones de moderación</td>
            <td>Registrar quién aprobó, rechazó o retiró cada contenido.</td>
          </tr>
          <tr>
            <td>
              Cambios de rol del equipo: rol anterior y nuevo, fecha, quién hizo
              el cambio y nota opcional
            </td>
            <td>
              Controlar los permisos y conservar un historial de los cambios.
            </td>
          </tr>
          <tr>
            <td>Plan de estudios, solo si activas la sincronización</td>
            <td>Mostrar tu avance en todos tus dispositivos.</td>
          </tr>
          <tr>
            <td>
              Registros técnicos del servidor (ruta, hora, resultado e IP)
            </td>
            <td>Detectar fallas y ataques.</td>
          </tr>
        </tbody>
      </table>
      <p>
        La base legal es tu consentimiento al crear la cuenta, aportar o activar
        la sincronización, y lo necesario para prestarte el servicio que pides.
        Tu correo solo se usa para los códigos y avisos de tu cuenta: no
        enviamos publicidad.
      </p>

      <h2 id="avance">3. Tu avance académico</h2>
      <ul>
        <li>
          Por defecto, lo que marcas en el planificador se guarda{" "}
          <strong>solo en tu navegador</strong>. MallaHub no lo recibe.
        </li>
        <li>
          Solo si tocas <strong>Sincronizar con mi cuenta</strong> se guarda en
          nuestro servidor: estado de cada curso, período, veces matriculado y
          curso elegido para cada espacio electivo. Puedes dejar de sincronizar
          cuando quieras y se borra de tu cuenta.
        </li>
        <li>
          El Excel del historial académico de UTEC{" "}
          <strong>se lee en tu navegador y no se sube</strong>. No guardamos tus
          notas, solo el resultado (aprobado, en curso o desaprobado).
        </li>
      </ul>

      <h2 id="publico">4. Qué es público</h2>
      <p>
        Los recursos aprobados muestran el autor y la fuente que indicaste, no
        tu cuenta. Tu nombre, correo y nombre de usuario no se muestran a otros
        usuarios. Los moderadores ven quién subió cada aporte, si eres
        estudiante verificado y la evidencia del permiso del docente, solo para
        revisarlo. Si propones un curso electivo, el equipo que edita las mallas
        ve tu nombre y nombre de usuario para revisar la propuesta; el curso
        aceptado no muestra quién lo propuso.
      </p>

      <h2 id="cookies">5. Cookies y almacenamiento local</h2>
      <p>
        Usamos solo una cookie de sesión, necesaria para mantenerte conectado, y
        el almacenamiento local del navegador para tu avance. No usamos cookies
        de publicidad ni de analítica.
      </p>

      <h2 id="proveedores">6. Dónde se guardan</h2>
      <p>
        No vendemos ni cedemos tus datos. Para funcionar usamos estos
        proveedores, que tratan datos por cuenta nuestra:
      </p>
      <ul>
        <li>
          <strong>Servidor de EDUVLT</strong>: base de datos, archivos aportados
          y backups.
        </li>
        <li>
          <strong>Vercel</strong> (Estados Unidos): sirve el sitio web.
        </li>
        <li>
          <strong>Cloudflare</strong>: protege y transporta las conexiones hacia
          el servidor.
        </li>
        <li>
          <strong>Google (Gmail)</strong>: envía los correos con los códigos.
        </li>
      </ul>
      <p>
        Algunos de estos proveedores están fuera del Perú, por lo que tus datos
        pueden transferirse a otros países (flujo transfronterizo). Al usar
        MallaHub aceptas esa transferencia, que se limita a lo necesario para
        prestar el servicio.
      </p>

      <h2 id="conservacion">7. Cuánto tiempo</h2>
      <ul>
        <li>Tu cuenta y tus datos: mientras la mantengas.</li>
        <li>
          Al eliminar tu cuenta se borran al instante tu perfil, sesiones,
          verificación y planes sincronizados. Los recursos que aportaste se
          mantienen publicados sin vínculo con tu cuenta. El historial de
          cambios de rol, incluida la nota opcional, permanece, pero se elimina
          el vínculo con la cuenta borrada.
        </li>
        <li>
          Las copias de seguridad se conservan 14 días; después de ese plazo tus
          datos desaparecen también de ellas.
        </li>
        <li>Los registros técnicos se rotan y borran en pocos días.</li>
      </ul>

      <h2 id="seguridad">8. Seguridad</h2>
      <p>
        Las conexiones van cifradas (HTTPS), las contraseñas se guardan con
        hash, los archivos se descargan con enlaces temporales y la base de
        datos no es accesible desde internet. Ningún sistema es infalible: si
        detectamos un incidente que afecte tus datos, te avisaremos.
      </p>

      <h2 id="derechos">9. Tus derechos</h2>
      <p>
        Puedes ejercer tus derechos de acceso, rectificación, cancelación y
        oposición (derechos ARCO):
      </p>
      <ul>
        <li>
          <strong>Acceso y rectificación</strong>: tus datos están en{" "}
          <Link href="/perfil">Mi perfil</Link>, donde puedes cambiar tu nombre
          de usuario. Para cualquier otro cambio, o para recibir una copia de
          tus datos, escríbenos.
        </li>
        <li>
          <strong>Cancelación</strong>: elimina tu cuenta desde{" "}
          <Link href="/perfil">Mi perfil → Eliminar mi cuenta</Link>, o pídenos
          retirar un aporte.
        </li>
        <li>
          <strong>Oposición</strong>: puedes dejar de sincronizar tu avance o
          dejar de usar el servicio en cualquier momento.
        </li>
      </ul>
      <p>
        Escribe a <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> desde
        el correo de tu cuenta. Respondemos dentro de los plazos de la ley (como
        máximo 20 días hábiles para el acceso y 10 para lo demás). Si no quedas
        conforme, puedes acudir a la Autoridad Nacional de Protección de Datos
        Personales del Ministerio de Justicia y Derechos Humanos.
      </p>

      <h2 id="cambios">10. Cambios</h2>
      <p>
        Si cambiamos esta política, actualizaremos la fecha de arriba y, si el
        cambio es importante, lo avisaremos en el sitio antes de aplicarlo.
      </p>
    </DocPage>
  );
}
