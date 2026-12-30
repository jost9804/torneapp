import { Stack } from 'expo-router';

import { STACK_SCREEN_OPTIONS } from '@/constants/theme';

const HOME = {
  index: { screen: 'index', title: 'Explorar' },
  saved: { screen: 'following', title: 'Siguiendo' },
} as const;

// Each copy of this shared group starts on its own screen, which lives in `(index)` or
// `(saved)` so that `/` belongs to a single tab. Links to a tournament from outside a tab
// open in the group that sorts first, so Explorar's name must come before Siguiendo's.
export const unstable_settings = {
  anchor: 'index',
  saved: { anchor: 'following' },
};

/** Shared by the Explorar and Siguiendo tabs so both open tournaments inside their own tab. */
export default function TournamentsStack({ segment }: { segment: string }) {
  const { screen, title } = segment.includes('saved') ? HOME.saved : HOME.index;

  return (
    <Stack screenOptions={STACK_SCREEN_OPTIONS}>
      <Stack.Screen name={screen} options={{ title }} />
      <Stack.Screen name="tournaments/[id]" options={{ title: 'Torneo' }} />
      <Stack.Screen name="members/[id]" options={{ title: 'Miembros' }} />
    </Stack>
  );
}
