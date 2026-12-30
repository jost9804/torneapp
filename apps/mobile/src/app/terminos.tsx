import { Bullets, LegalPage, LegalSection, SupportEmail } from '@/components/legal/legal-page';
import { ThemedText } from '@/components/themed-text';
import { PROVIDER } from '@/constants/legal';

export default function TermsScreen() {
  return (
    <LegalPage title="Términos de uso" dated>
      <ThemedText>
        Al crear una cuenta o entrar a TorneApp aceptas estos términos. {PROVIDER} ofrece la app
        gratis para organizar y seguir torneos aficionados.
      </ThemedText>
      <LegalSection title="Tu cuenta">
        <Bullets
          items={[
            'Debes tener 18 años o más y usar un correo tuyo.',
            'Cuida tu contraseña: respondes por lo que se haga con tu cuenta.',
            'Quien crea un torneo o un equipo lo administra y decide quién participa.',
          ]}
        />
      </LegalSection>
      <LegalSection title="Lo que publicas">
        <ThemedText>
          Los torneos y equipos son públicos. Lo que publicas sigue siendo tuyo; nos autorizas a
          mostrarlo en la app y en la web. Publica solo nombres e imágenes que puedas usar.
        </ThemedText>
        <ThemedText>No se permite:</ThemedText>
        <Bullets
          items={[
            'Insultos, amenazas, acoso o discriminación.',
            'Contenido sexual, violento o que ponga en riesgo a menores.',
            'Hacerse pasar por otra persona, equipo u organización.',
            'Publicar datos privados de alguien sin su permiso.',
            'Publicidad engañosa, estafas, apuestas o contenido ilegal.',
            'Resultados falsos para perjudicar a otros.',
          ]}
        />
      </LegalSection>
      <LegalSection title="Reportar y bloquear">
        <ThemedText>
          Puedes reportar un torneo, un equipo o una persona desde su pantalla, y bloquear a
          cualquiera para no ver lo que organiza. Revisamos los reportes y podemos retirar contenido
          o suspender cuentas que incumplan estos términos.
        </ThemedText>
      </LegalSection>
      <LegalSection title="El servicio">
        <ThemedText>
          Los resultados los registran los organizadores y árbitros de cada torneo: ellos responden
          por esa información y por la realización de los partidos. Hacemos lo posible por mantener
          la app disponible, pero puede tener interrupciones o cambios.
        </ThemedText>
      </LegalSection>
      <LegalSection title="Terminar">
        <ThemedText>
          Puedes eliminar tu cuenta cuando quieras. Estos términos se rigen por las leyes de
          Colombia. Para cualquier duda, escríbenos.
        </ThemedText>
        <SupportEmail />
      </LegalSection>
    </LegalPage>
  );
}
