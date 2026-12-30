import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Button } from '@/components/ui/button';
import { TeamPicker } from '@/components/ui/team-picker';
import { TextField } from '@/components/ui/text-field';
import { MaxContentWidth, Spacing } from '@/constants/theme';
import { api, type ReportReason, type ReportTarget } from '@/lib/api';
import { useRequireAuth } from '@/lib/auth';
import { useBlockUser } from '@/lib/queries';

const REASONS: { id: ReportReason; name: string }[] = [
  { id: 'OFFENSIVE', name: 'Insultos u ofensas' },
  { id: 'HARASSMENT', name: 'Acoso o amenazas' },
  { id: 'SEXUAL', name: 'Contenido sexual o violento' },
  { id: 'IMPERSONATION', name: 'Suplantación' },
  { id: 'SPAM', name: 'Spam o engaño' },
  { id: 'OTHER', name: 'Otro motivo' },
];

const close = () => (router.canGoBack() ? router.back() : router.replace('/'));

function BlockSection({ userId, name }: { userId: string; name: string }) {
  const { block } = useBlockUser();
  const requireAuth = useRequireAuth();
  return (
    <View style={styles.section}>
      <ThemedText type="heading">Bloquear a {name}</ThemedText>
      <ThemedText type="small" themeColor="textSecondary">
        {block.isSuccess
          ? 'Listo. Para deshacerlo, abre Perfil → Ajustes → Personas bloqueadas.'
          : 'No verás los torneos que organiza y no podrá unirse a los tuyos ni agregarte a los suyos. No se le avisa.'}
      </ThemedText>
      {block.isError ? (
        <ThemedText type="small" themeColor="danger">
          {block.error.message}
        </ThemedText>
      ) : null}
      {block.isSuccess ? null : (
        <Button
          title="Bloquear"
          variant="danger"
          loading={block.isPending}
          onPress={() => requireAuth(() => block.mutate(userId))}
        />
      )}
    </View>
  );
}

export default function ReportScreen() {
  const { type, id, name } = useLocalSearchParams<{
    type: ReportTarget;
    id: string;
    name: string;
  }>();
  const [reason, setReason] = useState<ReportReason | null>(null);
  const [details, setDetails] = useState('');
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async () => {
    if (!reason) return;
    setError(null);
    setBusy(true);
    try {
      await api.moderation.report({
        targetType: type,
        targetId: id,
        reason,
        details: details.trim() || undefined,
      });
      setSent(true);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo enviar el reporte');
    } finally {
      setBusy(false);
    }
  };

  return (
    <ThemedView style={styles.container}>
      <ScrollView contentInsetAdjustmentBehavior="automatic" keyboardShouldPersistTaps="handled">
        <View style={styles.content}>
          {sent ? (
            <View style={styles.section}>
              <ThemedText type="subtitle">Reporte enviado</ThemedText>
              <ThemedText themeColor="textSecondary">
                Gracias. Lo revisaremos y retiraremos lo que incumpla los términos de uso.
              </ThemedText>
            </View>
          ) : (
            <View style={styles.section}>
              <ThemedText type="subtitle">Reportar «{name}»</ThemedText>
              <ThemedText themeColor="textSecondary">
                ¿Qué pasa? No le diremos a nadie que fuiste tú.
              </ThemedText>
              <TeamPicker
                teams={REASONS}
                value={reason}
                onChange={(value) => setReason(value as ReportReason | null)}
              />
              <TextField
                label="Detalles (opcional)"
                value={details}
                onChangeText={setDetails}
                multiline
                maxLength={1000}
                style={styles.details}
              />
              {error ? <ThemedText themeColor="danger">{error}</ThemedText> : null}
              <Button title="Enviar reporte" disabled={!reason} loading={busy} onPress={submit} />
            </View>
          )}
          {type === 'USER' ? <BlockSection userId={id} name={name} /> : null}
          {sent ? <Button title="Cerrar" variant="secondary" onPress={close} /> : null}
        </View>
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    width: '100%',
    maxWidth: MaxContentWidth,
    alignSelf: 'center',
    padding: Spacing.three,
    gap: Spacing.five,
  },
  section: {
    gap: Spacing.three,
  },
  details: {
    minHeight: 96,
    textAlignVertical: 'top',
  },
});
