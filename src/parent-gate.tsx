import { useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { colours } from './theme';

/**
 * The first gate is a short sum. Twelve times seven is 84.
 * A later version can use a harder check. The answer sits in this file,
 * so this gate only shows the pattern.
 */
const ANSWER = '84';

type ParentGateProps = {
  children: ReactNode;
};

/**
 * Wrap every grown-up screen in this gate.
 *
 * The screen must do this itself when it renders. A link such as
 * noor://grown-ups opens that screen directly. It never presses a
 * button on the home screen, so a button check is not enough.
 */
export function ParentGate({ children }: ParentGateProps) {
  const [answer, setAnswer] = useState('');
  const [open, setOpen] = useState(false);
  const [tried, setTried] = useState(false);

  if (open) {
    return children;
  }

  function onContinue() {
    if (answer.trim() === ANSWER) {
      setOpen(true);
      return;
    }
    setTried(true);
  }

  return (
    <View style={styles.screen}>
      <Text accessibilityRole="header" style={styles.title}>
        Ask a grown-up
      </Text>
      <Text style={styles.body}>
        This part is for parents and carers. What is 12 times 7?
      </Text>
      <TextInput
        accessibilityLabel="Answer"
        keyboardType="number-pad"
        onChangeText={setAnswer}
        style={styles.input}
        value={answer}
      />
      {tried ? (
        <Text style={styles.hint}>That is not the answer. Ask a grown-up.</Text>
      ) : null}
      <Pressable
        accessibilityRole="button"
        onPress={onContinue}
        style={({ pressed }) => [styles.button, pressed && styles.pressed]}
      >
        <Text style={styles.buttonText}>Continue</Text>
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
  input: {
    marginTop: 24,
    minWidth: 120,
    minHeight: 56,
    borderWidth: 2,
    borderColor: colours.goldDeep,
    borderRadius: 16,
    paddingHorizontal: 16,
    color: colours.indigo,
    fontSize: 22,
    textAlign: 'center',
    backgroundColor: colours.white,
  },
  hint: {
    color: colours.warningText,
    fontSize: 16,
    marginTop: 12,
    textAlign: 'center',
  },
  button: {
    marginTop: 24,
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
