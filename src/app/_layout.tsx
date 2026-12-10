import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

import { colours } from '../theme';

/**
 * Expo Router turns each file in this folder into a screen.
 * This file joins those screens in a stack, like a pile of cards.
 * The home screen is index.tsx. The second screen is learn.tsx.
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
          contentStyle: { backgroundColor: colours.cream },
        }}
      >
        <Stack.Screen name="index" options={{ title: 'Home' }} />
        <Stack.Screen name="learn" options={{ title: 'Learn' }} />
      </Stack>
    </>
  );
}
