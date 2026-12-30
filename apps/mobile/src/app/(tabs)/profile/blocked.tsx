import { ScrollView, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ListRow } from '@/components/ui/list-row';
import { EmptyView, ErrorView, LoadingView } from '@/components/ui/status-view';
import { MaxContentWidth, Spacing } from '@/constants/theme';
import { useBlockedUsers, useBlockUser } from '@/lib/queries';

export default function BlockedScreen() {
  const { data, isPending, isError, error } = useBlockedUsers();
  const { unblock } = useBlockUser();

  if (isPending) return <LoadingView />;
  if (isError) return <ErrorView message={error.message} />;
  if (data.length === 0) {
    return (
      <EmptyView
        title="No has bloqueado a nadie"
        hint="Puedes bloquear a una persona desde Reportar, en la lista de miembros de un torneo o equipo."
      />
    );
  }

  return (
    <ScrollView contentInsetAdjustmentBehavior="automatic">
      <View style={styles.content}>
        {data.map((user) => (
          <ListRow key={user.id}>
            <ThemedText type="smallBold" style={styles.name}>
              {user.name}
            </ThemedText>
            <ThemedText
              type="linkPrimary"
              accessibilityRole="button"
              accessibilityLabel={`Desbloquear a ${user.name}`}
              onPress={() => unblock.mutate(user.id)}
            >
              Desbloquear
            </ThemedText>
          </ListRow>
        ))}
        {unblock.isError ? (
          <ThemedText type="small" themeColor="danger">
            {unblock.error.message}
          </ThemedText>
        ) : null}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    width: '100%',
    maxWidth: MaxContentWidth,
    alignSelf: 'center',
    padding: Spacing.three,
  },
  name: {
    flex: 1,
  },
});
