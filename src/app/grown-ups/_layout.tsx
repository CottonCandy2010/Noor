import { Slot } from 'expo-router';

import { ParentGate } from '../../parent-gate';

/**
 * Every screen in this folder is for grown-ups.
 * This layout checks the parent gate itself, so a direct link such as
 * noor://grown-ups or noor://grown-ups/settings cannot skip it.
 */
export default function GrownUpLayout() {
  return (
    <ParentGate>
      <Slot />
    </ParentGate>
  );
}
