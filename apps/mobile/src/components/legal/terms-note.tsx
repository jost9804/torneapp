import { Link } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

function TermsLinks() {
  return (
    <>
      <Link href="/terminos" style={styles.link}>
        Términos de uso
      </Link>{' '}
      y la{' '}
      <Link href="/privacidad" style={styles.link}>
        Política de privacidad
      </Link>
    </>
  );
}

/** For signing in, where continuing is the acceptance. */
export function TermsNote({ action }: { action: string }) {
  return (
    <ThemedText type="small" themeColor="textSecondary">
      Al {action} aceptas los <TermsLinks />.
    </ThemedText>
  );
}

/** Explicit acceptance, required before an account can publish anything. */
export function AcceptTerms({
  checked,
  onChange,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  const theme = useTheme();
  return (
    <View style={styles.row}>
      <Pressable
        accessibilityRole="checkbox"
        accessibilityState={{ checked }}
        accessibilityLabel="Acepto los términos de uso y la política de privacidad, y tengo 18 años o más"
        hitSlop={Spacing.two + Spacing.one}
        onPress={() => onChange(!checked)}
        style={[
          styles.box,
          {
            borderColor: checked ? theme.accent : theme.textSecondary,
            backgroundColor: checked ? theme.accent : theme.backgroundElement,
          },
        ]}
      >
        {checked ? (
          <ThemedText type="smallBold" themeColor="onAccent">
            ✓
          </ThemedText>
        ) : null}
      </Pressable>
      <ThemedText type="small" style={styles.text}>
        Tengo 18 años o más y acepto los <TermsLinks />.
      </ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.three,
  },
  box: {
    width: 24,
    height: 24,
    borderWidth: 2,
    borderRadius: Radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    flex: 1,
  },
  link: {
    textDecorationLine: 'underline',
  },
});
