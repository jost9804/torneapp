import { router } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { Bullets, LegalPage, LegalSection, SupportEmail } from '@/components/legal/legal-page';
import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { TextField } from '@/components/ui/text-field';
import { Spacing } from '@/constants/theme';
import { api } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { useDeletionPreview } from '@/lib/queries';

/** Typed by accounts without a password, so a stray tap can't delete them. */
const CONFIRMATION = 'ELIMINAR';

function DeleteForm({ email }: { email: string }) {
  const { signOut } = useAuth();
  const preview = useDeletionPreview();
  const [answer, setAnswer] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (preview.isPending) return <ActivityIndicator />;
  if (preview.isError) {
    return <ThemedText themeColor="danger">{preview.error.message}</ThemedText>;
  }
  const { needsPassword, tournaments, clubs } = preview.data;

  const submit = async () => {
    setError(null);
    setBusy(true);
    try {
      await api.account.remove(needsPassword ? answer : undefined);
      await signOut();
      router.replace('/');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo eliminar la cuenta');
      setBusy(false);
    }
  };

  return (
    <LegalSection title="Eliminar esta cuenta">
      <ThemedText>Vas a eliminar la cuenta {email}. No se puede deshacer.</ThemedText>
      {tournaments.length > 0 ? (
        <View style={styles.block}>
          <ThemedText>
            Eres el único administrador de estos torneos, así que también se borran, con sus
            partidos y resultados. Para conservarlos, agrega antes otro administrador en Gestionar
            miembros.
          </ThemedText>
          <Bullets items={tournaments.map((t) => t.name)} />
        </View>
      ) : null}
      {clubs.length > 0 ? (
        <View style={styles.block}>
          <ThemedText>También se borran estos equipos, que nadie más administra:</ThemedText>
          <Bullets items={clubs.map((c) => c.name)} />
        </View>
      ) : null}
      <TextField
        label={needsPassword ? 'Tu contraseña' : `Escribe ${CONFIRMATION} para confirmar`}
        value={answer}
        onChangeText={setAnswer}
        secureTextEntry={needsPassword}
        autoCapitalize={needsPassword ? 'none' : 'characters'}
        autoComplete={needsPassword ? 'current-password' : 'off'}
      />
      {error ? <ThemedText themeColor="danger">{error}</ThemedText> : null}
      <Button
        title="Eliminar mi cuenta"
        variant="danger"
        loading={busy}
        disabled={needsPassword ? answer.length === 0 : answer.trim() !== CONFIRMATION}
        onPress={submit}
      />
    </LegalSection>
  );
}

/** Public page required by Google Play; signed-in users delete their account right here. */
export default function DeleteAccountScreen() {
  const auth = useAuth();
  return (
    <LegalPage title="Eliminar tu cuenta de TorneApp">
      {auth.status === 'signedIn' ? (
        <DeleteForm email={auth.user.email} />
      ) : (
        <LegalSection title="Cómo eliminarla">
          <ThemedText>
            Entra con tu cuenta, aquí o en la app, y confirma con tu contraseña. En la app está en
            Perfil → Ajustes → Eliminar mi cuenta. El borrado es inmediato.
          </ThemedText>
          <Button title="Entrar para eliminar mi cuenta" onPress={() => router.push('/login')} />
        </LegalSection>
      )}
      <LegalSection title="Si no puedes entrar">
        <ThemedText>
          Escríbenos desde el correo de tu cuenta y la eliminamos en máximo 15 días hábiles.
        </ThemedText>
        <SupportEmail />
      </LegalSection>
      <LegalSection title="Qué se borra">
        <Bullets
          items={[
            'Tu nombre, correo, contraseña y foto.',
            'Tus roles, me gusta, torneos seguidos, solicitudes y bloqueos.',
            'Los torneos y equipos que nadie más administra.',
          ]}
        />
      </LegalSection>
      <LegalSection title="Qué se conserva">
        <Bullets
          items={[
            'Los torneos con otro administrador, con sus resultados, sin tu cuenta.',
            'El nombre que un organizador escribió en una plantilla. Pídenos quitarlo si es el tuyo.',
            'Los reportes que enviaste, sin tu nombre, para poder revisarlos.',
            'Las copias de seguridad, que se borran en máximo 45 días.',
          ]}
        />
      </LegalSection>
    </LegalPage>
  );
}

const styles = StyleSheet.create({
  block: {
    gap: Spacing.one,
  },
});
