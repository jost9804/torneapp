import { Bullets, LegalPage, LegalSection, SupportEmail } from '@/components/legal/legal-page';
import { ThemedText } from '@/components/themed-text';
import { PROVIDER } from '@/constants/legal';

export default function PrivacyScreen() {
  return (
    <LegalPage title="Política de privacidad" dated>
      <ThemedText>
        TorneApp es una app para organizar torneos de fútbol aficionado: equipos, calendario,
        resultados, tabla y goleadores. {PROVIDER} la opera y es responsable de tus datos, conforme
        a la Ley 1581 de 2012 de protección de datos personales de Colombia.
      </ThemedText>
      <LegalSection title="Qué datos guardamos">
        <Bullets
          items={[
            [
              'Tu cuenta',
              'nombre, correo y contraseña cifrada (nunca la guardamos legible). La foto de perfil es opcional.',
            ],
            [
              'Lo que publicas',
              'torneos, equipos, escudos, plantillas, reglamentos, resultados, tarjetas y observaciones de los partidos.',
            ],
            [
              'Tu participación',
              'tus roles en torneos y equipos, los torneos que sigues o te gustan, las personas que bloqueas y los reportes que envías.',
            ],
            [
              'En tu dispositivo',
              'tu sesión, la apariencia elegida y los torneos que viste hace poco. No salen de tu dispositivo, salvo la sesión, que identifica tus solicitudes.',
            ],
            [
              'Seguridad',
              'usamos la dirección IP por unos minutos para frenar intentos repetidos. No la guardamos.',
            ],
          ]}
        />
      </LegalSection>
      <LegalSection title="Qué es público">
        <ThemedText>
          Cualquiera puede ver los torneos y equipos, aunque no tenga cuenta: nombres, imágenes,
          plantillas, resultados, tarjetas, observaciones del árbitro y el nombre de quienes
          participan con un rol. Tu correo no es público: solo lo ven los administradores de los
          torneos a los que te unes o pides unirte.
        </ThemedText>
      </LegalSection>
      <LegalSection title="Permisos del celular">
        <ThemedText>
          Solo usamos la imagen que elijas para un torneo, un equipo o tu perfil. No pedimos tu
          ubicación, contactos, cámara ni micrófono.
        </ThemedText>
      </LegalSection>
      <LegalSection title="Quién nos ayuda a prestar el servicio">
        <Bullets
          items={[
            [
              'Resend',
              'envía los correos con tu código de confirmación; recibe tu nombre y tu correo.',
            ],
            ['Cloudflare', 'protege y transporta la conexión entre tu dispositivo y el servidor.'],
            ['Google Drive', 'guarda las copias de seguridad diarias en una cuenta privada.'],
            [
              'Expo',
              'entrega las actualizaciones de la app; recibe datos técnicos como la versión y el sistema operativo.',
            ],
          ]}
        />
        <ThemedText>
          No vendemos tus datos. No hay publicidad, rastreo entre apps ni analítica de terceros.
        </ThemedText>
      </LegalSection>
      <LegalSection title="Dónde y cuánto tiempo">
        <ThemedText>
          Los datos viajan cifrados (HTTPS) y se guardan en un servidor administrado por {PROVIDER}{' '}
          mientras tengas tu cuenta. Al eliminarla se borran de inmediato, y de las copias de
          seguridad en máximo 45 días.
        </ThemedText>
      </LegalSection>
      <LegalSection title="Tus derechos">
        <ThemedText>
          Puedes conocer, corregir y pedir que se borren tus datos. Si apareces en la plantilla de
          un equipo sin haberlo autorizado, escríbenos y quitamos tu nombre. Respondemos en máximo
          15 días hábiles.
        </ThemedText>
        <SupportEmail />
      </LegalSection>
      <LegalSection title="Menores de edad">
        <ThemedText>
          Las cuentas son para mayores de 18 años. Quien inscriba a un menor en una plantilla debe
          tener la autorización de su madre, padre o acudiente.
        </ThemedText>
      </LegalSection>
      <LegalSection title="Cambios">
        <ThemedText>
          Si esta política cambia, actualizaremos esta página y la fecha de arriba.
        </ThemedText>
      </LegalSection>
    </LegalPage>
  );
}
