import { StyleSheet, Text, View } from 'react-native';

import { ParentGate } from '../parent-gate';
import { colours } from '../theme';

/**
 * This screen checks the parent gate itself, as soon as it renders.
 * Opening noor://grown-ups still shows the gate, not these notes.
 */
export default function GrownUpsScreen() {
  return (
    <ParentGate>
      <View style={styles.screen}>
        <Text accessibilityRole="header" style={styles.title}>
          Notes for parents and carers
        </Text>
        <Text style={styles.body}>This area is only for grown-ups.</Text>
      </View>
    </ParentGate>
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
});
