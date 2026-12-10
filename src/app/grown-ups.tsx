import { StyleSheet, Text } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ParentGate } from '../parent-gate';
import { ScreenScroll } from '../screen-scroll';
import { colours } from '../theme';

/**
 * This screen checks the parent gate itself, as soon as it renders.
 * Opening noor://grown-ups still shows the gate, not these notes.
 */
export default function GrownUpsScreen() {
  const insets = useSafeAreaInsets();

  return (
    <ParentGate>
      <ScreenScroll style={styles.screen} bottomInset={insets.bottom}>
        <Text accessibilityRole="header" style={styles.title}>
          Notes for parents and carers
        </Text>
        <Text style={styles.body}>This area is only for grown-ups.</Text>
      </ScreenScroll>
    </ParentGate>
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
});
