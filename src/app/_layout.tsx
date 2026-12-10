import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

import { colours } from '../theme';

/**
 * Expo Router turns each file in this folder into a screen.
 * This file joins those screens in a stack, like a pile of cards.
 * The home screen is index.tsx. The second screen is learn.tsx.
 * The grown-up screen is grown-ups.tsx. That screen checks the parent gate itself.
 * A missing address shows +not-found.tsx, not Expo's developer page.
 */
export default function RootLayout() {
  return (
    <>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: colours.indigo },
          headerTintColor: colours.gold,
          headerTitleStyle: { color: colours.gold },
          headerShadowVisible: false,
          contentStyle: { backgroundColor: colours.background },
        }}
      >
        <Stack.Screen name="index" options={{ title: 'Home' }} />
        <Stack.Screen name="learn" options={{ title: 'Learn' }} />
        <Stack.Screen name="grown-ups" options={{ title: 'Grown-ups' }} />
        <Stack.Screen name="+not-found" options={{ title: 'Not here' }} />
      </Stack>
    </>
  );
}
