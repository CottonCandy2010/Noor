import { StyleSheet, Text, View } from 'react-native';

import { colours } from '../../theme';

/** Changing the age band is a grown-up step, so it lives behind the gate. */
export default function AgeBandScreen() {
  return (
    <View style={styles.screen}>
      <Text accessibilityRole="header" style={styles.title}>
        Change the age band
      </Text>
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
  title: {
    color: colours.indigo,
    fontSize: 32,
    fontWeight: '700',
    textAlign: 'center',
  },
});
