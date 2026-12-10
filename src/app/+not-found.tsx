import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colours } from '../theme';

/**
 * This file is Expo Router's not-found route (app/+not-found).
 * The app directory in this project is src/app, so the file lives here.
 * An address that is not a real page shows this screen.
 * Children see a kind message and a Home button. They do not see a sitemap.
 */
export default function NotFoundScreen() {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.screen, { paddingBottom: insets.bottom + 24 }]}>
      <View style={styles.mark} />
      <Text accessibilityRole="header" style={styles.title}>
        This page is not here.
      </Text>
      <Text style={styles.body}>That is all right. You can go home.</Text>
      {/* replace opens home, even when this page was the first one opened. */}
      <Pressable
        accessibilityRole="button"
        onPress={() => router.replace('/')}
        style={({ pressed }) => [styles.button, pressed && styles.pressed]}
      >
        <Text style={styles.buttonText}>Home</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colours.background,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  mark: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: colours.gold,
    marginBottom: 24,
  },
  title: {
    color: colours.indigo,
    fontSize: 36,
    fontWeight: '700',
    textAlign: 'center',
  },
  body: {
    color: colours.textDark,
    fontSize: 18,
    lineHeight: 28,
    marginTop: 16,
    textAlign: 'center',
  },
  button: {
    marginTop: 36,
    backgroundColor: colours.indigo,
    borderRadius: 28,
    paddingVertical: 16,
    paddingHorizontal: 28,
    minHeight: 56,
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.85,
  },
  buttonText: {
    color: colours.gold,
    fontSize: 18,
    fontWeight: '700',
    textAlign: 'center',
  },
});
