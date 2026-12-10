import { router } from 'expo-router';
import { useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colours } from './theme';

const HOLD_MS = 3000;

type GrownUpButtonProps = {
  top: number;
};

/**
 * A tap does nothing. The grown-up must hold for 3 seconds.
 * The gold circle fills the ring while they hold.
 */
export function GrownUpButton({ top }: GrownUpButtonProps) {
  const [progress, setProgress] = useState(0);
  const startedAt = useRef<number | null>(null);
  const frame = useRef<number | null>(null);
  const opened = useRef(false);

  function stopHold() {
    if (frame.current != null) {
      cancelAnimationFrame(frame.current);
    }
    frame.current = null;
    startedAt.current = null;
  }

  function tick() {
    if (startedAt.current == null) {
      return;
    }
    // The hold is measured from the press, not during render.
    // eslint-disable-next-line react-hooks/purity
    const next = (Date.now() - startedAt.current) / HOLD_MS;
    if (next >= 1) {
      opened.current = true;
      stopHold();
      setProgress(0);
      router.navigate('/grown-ups');
      return;
    }
    setProgress(next);
    frame.current = requestAnimationFrame(tick);
  }

  function onPressIn() {
    opened.current = false;
    startedAt.current = Date.now();
    frame.current = requestAnimationFrame(tick);
  }

  function onPressOut() {
    if (opened.current) {
      return;
    }
    stopHold();
    setProgress(0);
  }

  return (
    <Pressable
      accessibilityLabel="Grown-ups"
      accessibilityRole="button"
      onPressIn={onPressIn}
      onPressOut={onPressOut}
      style={[styles.button, { top }]}
    >
      <View accessibilityElementsHidden style={styles.ring}>
        <View
          style={[
            styles.fill,
            { transform: [{ scale: progress === 0 ? 0.001 : progress }] },
          ]}
        />
      </View>
      <Text style={styles.label}>Grown-ups</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    position: 'absolute',
    right: 16,
    minWidth: 48,
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
  },
  ring: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 3,
    borderColor: colours.gold,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  fill: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colours.gold,
  },
  label: {
    color: colours.gold,
    fontSize: 16,
    marginTop: 4,
    textAlign: 'center',
  },
});
