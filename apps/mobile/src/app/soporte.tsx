import { LegalPage, LegalSection, SupportEmail } from '@/components/legal/legal-page';
import { ThemedText } from '@/components/themed-text';

export default function SupportScreen() {
  return (
    <LegalPage title="Soporte">
      <ThemedText>¿Tienes una pregunta o un problema con TorneApp? Escríbenos.</ThemedText>
      <SupportEmail />
      <LegalSection title="No me llega el código al correo">
        <ThemedText>
          Revisa la carpeta de spam y que el correo esté bien escrito. Puedes pedir otro código
          desde Perfil después de un minuto.
        </ThemedText>
      </LegalSection>
      <LegalSection title="Olvidé mi contraseña">
        <ThemedText>
          Escríbenos desde el correo de tu cuenta y te ayudamos a recuperarla.
        </ThemedText>
      </LegalSection>
      <LegalSection title="Quiero ser árbitro, técnico o jugador de un torneo">
        <ThemedText>
          Abre el torneo, toca Unirme y elige tu rol. El administrador del torneo aprueba la
          solicitud.
        </ThemedText>
      </LegalSection>
      <LegalSection title="Vi algo inapropiado">
        <ThemedText>
          En la pantalla del torneo o del equipo toca Reportar. También puedes reportar o bloquear a
          una persona desde la lista de miembros.
        </ThemedText>
      </LegalSection>
    </LegalPage>
  );
}
