import { useEffect } from 'react';
import {
  cancelAnimation,
  Easing,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';

import type { Expression } from './expressions';

/** Endless movements shared by every drawing of a patient. */
export interface PatientMotion {
  /** 0 is a full exhale, 1 a full inhale. */
  breath: SharedValue<number>;
  /** 1 is closed eyes. */
  blink: SharedValue<number>;
  /** How open the mouth is while talking. */
  speech: SharedValue<number>;
  /** Where the eyes look, from -1 to 1. */
  gaze: SharedValue<number>;
  /** A drop of sweat, from the temple to the jaw. */
  sweat: SharedValue<number>;
}

const glance = (to: number, after: number) => withDelay(after, withTiming(to, { duration: 260 }));

export function usePatientMotion({ breath }: Expression, { paused = false, talking = false }): PatientMotion {
  return {
    breath: useLoop(
      paused,
      () => withRepeat(withTiming(1, { duration: breath.duration / 2, easing: Easing.inOut(Easing.sin) }), -1, true),
      breath.duration,
    ),
    blink: useLoop(paused, () =>
      withRepeat(
        withSequence(
          withDelay(2600, withTiming(1, { duration: 90 })),
          withTiming(0, { duration: 130 }),
          withDelay(3900, withTiming(1, { duration: 90 })),
          withTiming(0, { duration: 110 }),
          // A quick double blink now and then.
          withTiming(1, { duration: 90 }),
          withTiming(0, { duration: 130 }),
        ),
        -1,
      )),
    speech: useLoop(paused || !talking, () =>
      withRepeat(
        withSequence(
          withTiming(1, { duration: 130 }),
          withTiming(0.2, { duration: 110 }),
          withTiming(0.7, { duration: 100 }),
          withTiming(0.05, { duration: 140 }),
        ),
        -1,
      )),
    gaze: useLoop(paused, () =>
      withRepeat(withSequence(glance(0.9, 2200), glance(0, 900), glance(-0.8, 3100), glance(0, 1200)), -1)),
    sweat: useLoop(paused, () => withRepeat(withTiming(1, { duration: 3400, easing: Easing.in(Easing.quad) }), -1)),
  };
}

/** Runs an endless animation while not paused, and returns to rest otherwise. */
export function useLoop(paused: boolean, createLoop: () => number, restartKey = 0): SharedValue<number> {
  const value = useSharedValue(0);
  useEffect(() => {
    if (paused) return;
    value.set(createLoop());
    return () => {
      cancelAnimation(value);
      value.set(0);
    };
    // The loop itself never changes; only its speed can.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, paused, restartKey]);
  return value;
}
