import { useEffect, useRef, useState, type ReactNode } from 'react';
import { AppState, Pressable, StyleSheet, Text, View } from 'react-native';

import { makeQuestion, type ParentQuestion } from './parent-question';
import { readStored, writeStored } from './storage';
import { colours } from './theme';

/** Saved on the device so closing the app does not skip the wait. */
export const PARENT_GATE_LOCK_KEY = 'parentGate.lockedUntil';

const LOCK_MS = 60_000;
const WRONG_LIMIT = 3;
const PAD = [
  '1',
  '2',
  '3',
  '4',
  '5',
  '6',
  '7',
  '8',
  '9',
  'delete',
  '0',
] as const;

type ParentGateProps = {
  children: ReactNode;
};

type Phase = 'loading' | 'asking' | 'locked' | 'open';

/**
 * Wrap every grown-up screen in this gate.
 * The screen must do this itself when it renders, so a link such as
 * noor://grown-ups cannot skip it.
 *
 * The question is in words. The answer is typed on the pad in this app.
 * Nothing here is sent anywhere, and key presses are not logged.
 */
export function ParentGate({ children }: ParentGateProps) {
  const [phase, setPhase] = useState<Phase>('loading');
  const [question, setQuestion] = useState<ParentQuestion | null>(null);
  const [typed, setTyped] = useState('');
  const [wrongCount, setWrongCount] = useState(0);
  const [showWrong, setShowWrong] = useState(false);
  const [lockedUntil, setLockedUntil] = useState<number | null>(null);
  const phaseRef = useRef<Phase>('loading');

  function setGatePhase(next: Phase) {
    phaseRef.current = next;
    setPhase(next);
  }

  useEffect(() => {
    let alive = true;
    readStored(PARENT_GATE_LOCK_KEY)
      .then((raw) => {
        if (!alive) {
          return;
        }
        const until = raw == null ? 0 : Number(raw);
        if (until > Date.now()) {
          setLockedUntil(until);
          setGatePhase('locked');
          return;
        }
        setQuestion(makeQuestion());
        setGatePhase('asking');
      })
      .catch(() => {
        if (!alive) {
          return;
        }
        setQuestion(makeQuestion());
        setGatePhase('asking');
      });
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    if (phase !== 'locked' || lockedUntil == null) {
      return;
    }
    const wait = Math.max(0, lockedUntil - Date.now());
    const timer = setTimeout(() => {
      setQuestion(makeQuestion());
      setWrongCount(0);
      setShowWrong(false);
      setGatePhase('asking');
    }, wait);
    return () => clearTimeout(timer);
  }, [phase, lockedUntil]);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (next) => {
      if (next !== 'background' && next !== 'inactive') {
        return;
      }
      setTyped('');
      setShowWrong(false);
      setWrongCount(0);
      if (phaseRef.current === 'locked' || phaseRef.current === 'loading') {
        return;
      }
      setQuestion(makeQuestion());
      setGatePhase('asking');
    });
    return () => subscription.remove();
  }, []);

  function pressKey(key: string) {
    if (phase !== 'asking') {
      return;
    }
    if (key === 'delete') {
      setTyped((current) => current.slice(0, -1));
      return;
    }
    setTyped((current) => (current.length >= 4 ? current : current + key));
  }

  async function onContinue() {
    if (phase !== 'asking' || question == null) {
      return;
    }
    if (typed === String(question.answer)) {
      setGatePhase('open');
      return;
    }
    const nextWrong = wrongCount + 1;
    setTyped('');
    if (nextWrong >= WRONG_LIMIT) {
      const until = Date.now() + LOCK_MS;
      await writeStored(PARENT_GATE_LOCK_KEY, String(until));
      setLockedUntil(until);
      setWrongCount(0);
      setShowWrong(false);
      setGatePhase('locked');
      return;
    }
    setWrongCount(nextWrong);
    setShowWrong(true);
  }

  if (phase === 'open') {
    return children;
  }

  return (
    <View style={styles.screen}>
      <Text accessibilityRole="header" style={styles.title}>
        Ask a grown-up
      </Text>
      <Text style={styles.help}>
        This part is for grown-ups. Ask a grown-up to help.
      </Text>
      {phase === 'locked' ? (
        <Text style={styles.body}>
          Please ask a grown-up to try again in a minute
        </Text>
      ) : null}
      {phase === 'asking' && question != null ? (
        <>
          <Text accessibilityRole="text" style={styles.body}>
            {question.words}
          </Text>
          <View accessibilityLabel="Your answer" style={styles.answer}>
            <Text style={styles.answerText}>{typed}</Text>
          </View>
          {showWrong ? (
            <Text style={styles.hint}>That is not the answer.</Text>
          ) : null}
          <View style={styles.pad}>
            {PAD.map((key) => (
              <Pressable
                accessibilityLabel={key === 'delete' ? 'Delete' : key}
                accessibilityRole="button"
                key={key}
                onPress={() => pressKey(key)}
                style={({ pressed }) => [styles.key, pressed && styles.pressed]}
              >
                <Text style={styles.keyText}>
                  {key === 'delete' ? '⌫' : key}
                </Text>
              </Pressable>
            ))}
          </View>
          <Pressable
            accessibilityRole="button"
            onPress={() => onContinue()}
            style={({ pressed }) => [
              styles.continue,
              pressed && styles.pressed,
            ]}
          >
            <Text style={styles.continueText}>Continue</Text>
          </Pressable>
        </>
      ) : null}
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
    paddingVertical: 24,
  },
  title: {
    color: colours.indigo,
    fontSize: 32,
    fontWeight: '700',
    textAlign: 'center',
  },
  help: {
    color: colours.textDark,
    fontSize: 18,
    lineHeight: 26,
    marginTop: 12,
    textAlign: 'center',
  },
  body: {
    color: colours.textDark,
    fontSize: 18,
    lineHeight: 26,
    marginTop: 16,
    textAlign: 'center',
  },
  answer: {
    marginTop: 16,
    minWidth: 140,
    minHeight: 56,
    borderWidth: 2,
    borderColor: colours.goldDeep,
    borderRadius: 16,
    paddingHorizontal: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colours.white,
  },
  answerText: {
    color: colours.indigo,
    fontSize: 28,
    fontWeight: '700',
  },
  hint: {
    color: colours.warningText,
    fontSize: 18,
    marginTop: 12,
    textAlign: 'center',
  },
  pad: {
    marginTop: 16,
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    maxWidth: 240,
    gap: 8,
  },
  key: {
    width: 64,
    height: 56,
    borderRadius: 16,
    backgroundColor: colours.indigo,
    alignItems: 'center',
    justifyContent: 'center',
  },
  keyText: {
    color: colours.gold,
    fontSize: 22,
    fontWeight: '700',
  },
  continue: {
    marginTop: 16,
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
  continueText: {
    color: colours.indigo,
    fontSize: 18,
    fontWeight: '700',
    textAlign: 'center',
  },
});
