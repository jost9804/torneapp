import { router } from 'expo-router';

import { ThemedText } from '@/components/themed-text';
import type { ReportTarget } from '@/lib/api';

/** Quiet text action that opens the report form; for people it also offers to block them. */
export function ReportLink({
  type,
  id,
  name,
  label = 'Reportar',
}: {
  type: ReportTarget;
  id: string;
  name: string;
  label?: string;
}) {
  return (
    <ThemedText
      type="link"
      themeColor="textSecondary"
      accessibilityRole="button"
      accessibilityLabel={type === 'USER' ? `Reportar o bloquear a ${name}` : label}
      onPress={() => router.push({ pathname: '/report', params: { type, id, name } })}
    >
      {label}
    </ThemedText>
  );
}
