import { router } from 'expo-router';
import { Pressable, StyleSheet, Text } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ScreenScroll } from '../screen-scroll';
import { colours } from '../theme';

export default function LearnScreen() {
  const insets = useSafeAreaInsets();

  return (
    <ScreenScroll style={styles.screen} bottomInset={insets.bottom}>
      <Text accessibilityRole="header" style={styles.title}>
        A next step
      </Text>
      <Text style={styles.body}>
        This screen is a placeholder. It shows that you can move from one screen
        to another.
      </Text>
      {/* dismissTo closes this screen and shows the home screen again. */}
      <Pressable
        accessibilityRole="button"
        onPress={() => router.dismissTo('/')}
        style={({ pressed }) => [styles.button, pressed && styles.pressed]}
      >
        <Text style={styles.buttonText}>Back to home</Text>
      </Pressable>
    </ScreenScroll>
  );
}

const styles = StyleSheet.create({
  screen: {
    backgroundColor: colours.cream,
  },
  title: {
    color: colours.indigo,
    fontSize: 36,
    fontWeight: '700',
    textAlign: 'center',
  },
  body: {
    color: colours.indigoSoft,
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
