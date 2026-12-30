import { Image } from 'expo-image';
import { Link, router } from 'expo-router';
import { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';

import { VerifyEmailNotice } from '@/components/auth/verify-email-notice';
import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { Crest } from '@/components/ui/crest';
import { ListRow } from '@/components/ui/list-row';
import { FontFamily, MaxContentWidth, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { useAuth } from '@/lib/auth';
import { api, type User } from '@/lib/api';
import { CLUB_ROLE_LABEL, plural } from '@/lib/format';
import { imageForm, imageUrl, pickSquareImage } from '@/lib/images';
import { useMyClubs } from '@/lib/queries';

const AVATAR_SIZE = 88;

function initials(name: string) {
  const words = name.trim().split(/\s+/).filter(Boolean);
  const letters = words.length > 1 ? words[0][0] + words[words.length - 1][0] : name.slice(0, 2);
  return letters.toUpperCase();
}

function Avatar({ user }: { user: User }) {
  const theme = useTheme();
  const source = imageUrl(user.avatarUrl);
  if (source) {
    return (
      <Image
        source={source}
        style={styles.avatar}
        contentFit="cover"
        accessibilityLabel={`Foto de ${user.name}`}
      />
    );
  }
  return (
    <View style={[styles.avatar, { backgroundColor: theme.brand }]} accessible={false}>
      <ThemedText style={[styles.initials, { color: theme.onBrand }]}>
        {initials(user.name)}
      </ThemedText>
    </View>
  );
}

/** Teams the user created or holds a role in. */
function MyClubs() {
  const { data, isPending, isError, error } = useMyClubs(true);
  return (
    <View style={styles.section}>
      <ThemedText type="heading">Mis equipos</ThemedText>
      {isPending ? <ActivityIndicator /> : null}
      {isError ? (
        <ThemedText type="small" themeColor="danger">
          {error.message}
        </ThemedText>
      ) : null}
      {data?.map((club) => (
        <Link key={club.id} href={{ pathname: '/clubs/[id]', params: { id: club.id } }} asChild>
          <ListRow>
            <Crest url={club.crestUrl} name={club.name} size={40} />
            <View style={styles.flex}>
              <ThemedText type="smallBold" numberOfLines={1}>
                {club.name}
              </ThemedText>
              <ThemedText type="small" themeColor="textSecondary">
                {(club.members ?? []).map((m) => CLUB_ROLE_LABEL[m.role]).join(' · ')} ·{' '}
                {plural(club._count.entries, 'torneo', 'torneos')}
              </ThemedText>
            </View>
          </ListRow>
        </Link>
      ))}
      {data?.length === 0 ? (
        <ThemedText type="small" themeColor="textSecondary">
          Crea tu equipo para inscribirlo en torneos y guardar su historial.
        </ThemedText>
      ) : null}
      <Button title="Crear equipo" variant="secondary" onPress={() => router.push('/clubs/new')} />
    </View>
  );
}

/** Tapping the photo picks a new one from the phone's library or the computer. */
function EditableAvatar({ user, onChange }: { user: User; onChange: (user: User) => void }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const change = async () => {
    setError(null);
    try {
      const image = await pickSquareImage();
      if (!image) return;
      setBusy(true);
      onChange(await api.auth.setAvatar(await imageForm(image)));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo cambiar la foto');
    } finally {
      setBusy(false);
    }
  };

  return (
    <View style={styles.names}>
      <Pressable
        onPress={change}
        disabled={busy}
        accessibilityRole="button"
        accessibilityLabel="Cambiar foto de perfil"
        style={({ pressed }) => ({ opacity: busy ? 0.5 : pressed ? 0.7 : 1 })}
      >
        <Avatar user={user} />
        {busy ? <ActivityIndicator style={StyleSheet.absoluteFill} /> : null}
      </Pressable>
      <ThemedText
        type="linkPrimary"
        accessibilityRole="button"
        onPress={busy ? undefined : change}
      >
        {busy ? 'Subiendo…' : user.avatarUrl ? 'Cambiar foto' : 'Agregar foto'}
      </ThemedText>
      {error ? (
        <ThemedText type="small" themeColor="danger">
          {error}
        </ThemedText>
      ) : null}
    </View>
  );
}

/** Asks before signing out; browsers have no native alert with buttons. */
function confirmSignOut(signOut: () => Promise<void>) {
  if (Platform.OS === 'web') {
    if (window.confirm('¿Cerrar sesión en este dispositivo?')) signOut();
    return;
  }
  Alert.alert('Cerrar sesión', '¿Cerrar sesión en este dispositivo?', [
    { text: 'Cancelar', style: 'cancel' },
    { text: 'Cerrar sesión', style: 'destructive', onPress: () => signOut() },
  ]);
}

export default function ProfileScreen() {
  const auth = useAuth();

  if (auth.status === 'loading') {
    return (
      <View style={styles.centered}>
        <ActivityIndicator />
      </View>
    );
  }

  if (auth.status === 'signedOut') {
    return (
      <ScrollView contentInsetAdjustmentBehavior="automatic">
        <View style={styles.content}>
          <View style={styles.section}>
            <ThemedText type="heading">Sin sesión</ThemedText>
            <ThemedText type="small" themeColor="textSecondary">
              Entra para seguir torneos, darles me gusta, crear los tuyos y unirte como árbitro,
              técnico o jugador.
            </ThemedText>
            <View style={styles.buttons}>
              <Button
                title="Crear cuenta"
                variant="secondary"
                onPress={() => router.push('/register')}
                style={styles.flex}
              />
              <Button title="Entrar" onPress={() => router.push('/login')} style={styles.flex} />
            </View>
          </View>
        </View>
      </ScrollView>
    );
  }

  const { user, signOut } = auth;
  return (
    <ScrollView contentInsetAdjustmentBehavior="automatic">
      <View style={styles.content}>
        <View style={styles.identity}>
          <EditableAvatar user={user} onChange={auth.setUser} />
          <View style={styles.names}>
            <ThemedText type="subtitle" style={styles.centerText}>
              {user.name}
            </ThemedText>
            <ThemedText type="small" themeColor="textSecondary" style={styles.centerText}>
              {user.email}
            </ThemedText>
          </View>
        </View>
        <VerifyEmailNotice action="crear torneos y equipos, o inscribirte" />
        <MyClubs />
        <ThemedText type="small" themeColor="textSecondary">
          Tus roles se ven en cada torneo. Para cambiar de rol, pídelo al administrador del torneo.
        </ThemedText>
        <Button title="Cerrar sesión" variant="danger" onPress={() => confirmSignOut(signOut)} />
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
    gap: Spacing.four,
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  section: {
    gap: Spacing.two,
  },
  identity: {
    alignItems: 'center',
    gap: Spacing.three,
    paddingTop: Spacing.three,
  },
  names: {
    alignItems: 'center',
    gap: Spacing.half,
  },
  centerText: {
    textAlign: 'center',
  },
  avatar: {
    width: AVATAR_SIZE,
    height: AVATAR_SIZE,
    borderRadius: AVATAR_SIZE / 2,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  initials: {
    fontFamily: FontFamily.display,
    fontSize: 36,
    lineHeight: 40,
  },
  buttons: {
    flexDirection: 'row',
    gap: Spacing.two,
  },
  flex: {
    flex: 1,
  },
});
