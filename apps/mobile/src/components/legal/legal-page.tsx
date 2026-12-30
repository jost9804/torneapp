import { Link, type Href } from 'expo-router';
import Head from 'expo-router/head';
import type { ReactNode } from 'react';
import { Linking, ScrollView, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { LEGAL_UPDATED, SUPPORT_EMAIL } from '@/constants/legal';
import { FontFamily, MaxContentWidth, Spacing } from '@/constants/theme';

const PAGES: { href: Href; label: string }[] = [
  { href: '/privacidad', label: 'Privacidad' },
  { href: '/terminos', label: 'Términos de uso' },
  { href: '/eliminar-cuenta', label: 'Eliminar cuenta' },
  { href: '/soporte', label: 'Soporte' },
];

/** Links between the public pages; also used in Ajustes. */
export function LegalLinks() {
  return (
    <View style={styles.links}>
      {PAGES.map(({ href, label }) => (
        <Link key={label} href={href}>
          <ThemedText type="linkPrimary">{label}</ThemedText>
        </Link>
      ))}
    </View>
  );
}

export function SupportEmail() {
  return (
    <ThemedText
      type="linkPrimary"
      accessibilityRole="link"
      onPress={() => Linking.openURL(`mailto:${SUPPORT_EMAIL}`)}
    >
      {SUPPORT_EMAIL}
    </ThemedText>
  );
}

export function LegalSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View style={styles.section}>
      <ThemedText type="heading" accessibilityRole="header">
        {title}
      </ThemedText>
      {children}
    </View>
  );
}

export function Bullets({ items }: { items: (string | [label: string, text: string])[] }) {
  return (
    <View style={styles.bullets}>
      {items.map((item) => {
        const [label, text] = typeof item === 'string' ? [null, item] : item;
        return (
          <View key={text} style={styles.bullet}>
            <ThemedText>•</ThemedText>
            <ThemedText style={styles.bulletText}>
              {label ? <ThemedText style={styles.label}>{label}: </ThemedText> : null}
              {text}
            </ThemedText>
          </View>
        );
      })}
    </View>
  );
}

/** Pages the app stores link to: they open without signing in, on the web and in the app. */
export function LegalPage({
  title,
  dated = false,
  children,
}: {
  title: string;
  dated?: boolean;
  children: ReactNode;
}) {
  return (
    <ThemedView style={styles.container}>
      <Head>
        <title>{`${title} · TorneApp`}</title>
      </Head>
      <ScrollView contentInsetAdjustmentBehavior="automatic" keyboardShouldPersistTaps="handled">
        <View style={styles.content}>
          <View style={styles.intro}>
            <ThemedText type="subtitle">{title}</ThemedText>
            {dated ? (
              <ThemedText type="small" themeColor="textSecondary">
                Última actualización: {LEGAL_UPDATED}
              </ThemedText>
            ) : null}
          </View>
          {children}
          <LegalLinks />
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
    paddingBottom: Spacing.five,
    gap: Spacing.four,
  },
  intro: {
    gap: Spacing.one,
  },
  section: {
    gap: Spacing.two,
  },
  bullets: {
    gap: Spacing.one,
  },
  bullet: {
    flexDirection: 'row',
    gap: Spacing.two,
  },
  bulletText: {
    flex: 1,
  },
  label: {
    fontFamily: FontFamily.bodySemiBold,
  },
  links: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    columnGap: Spacing.three,
  },
});
