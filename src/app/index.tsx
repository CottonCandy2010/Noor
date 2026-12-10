import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colours } from '../theme';

export default function HomeScreen() {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.screen, { paddingBottom: insets.bottom + 24 }]}>
      <View style={styles.mark} />
      <Text accessibilityRole="header" style={styles.title}>
        Noor
      </Text>
      <Text style={styles.line}>A calm place to learn.</Text>
      <Text style={styles.note}>For children aged 3 to 12.</Text>
      {/* navigate opens the next screen. */}
      <Pressable
        accessibilityRole="button"
        onPress={() => router.navigate('/learn')}
        style={({ pressed }) => [styles.button, pressed && styles.pressed]}
      >
        <Text style={styles.buttonText}>See the next screen</Text>
      </Pressable>
      <Pressable
        accessibilityRole="button"
        onPress={() => router.navigate('/grown-ups')}
        style={({ pressed }) => [styles.grownUps, pressed && styles.pressed]}
      >
        <Text style={styles.grownUpsText}>Grown-ups</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colours.indigo,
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
    color: colours.gold,
    fontSize: 64,
    fontWeight: '700',
    letterSpacing: 1,
  },
  line: {
    color: colours.cream,
    fontSize: 22,
    marginTop: 12,
    textAlign: 'center',
  },
  note: {
    color: colours.cream,
    fontSize: 16,
    marginTop: 8,
    textAlign: 'center',
  },
  button: {
    marginTop: 36,
    backgroundColor: colours.gold,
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
    color: colours.indigo,
    fontSize: 18,
    fontWeight: '700',
    textAlign: 'center',
  },
  grownUps: {
    marginTop: 28,
    minHeight: 44,
    justifyContent: 'center',
  },
  grownUpsText: {
    color: colours.gold,
    fontSize: 16,
    textAlign: 'center',
  },
});
