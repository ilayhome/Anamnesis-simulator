import { useCallback, useEffect, useState } from 'react';
import { useReducedMotion } from 'react-native-reanimated';

/**
 * Plays the animation of one action at a time. The action itself is recorded
 * immediately; the caller only hides its result while `active`.
 */
export function useActionRun<Id extends string>(timeFor: (id: Id) => number) {
  const [active, setActive] = useState<Id>();
  const reducedMotion = useReducedMotion();
  const time = active === undefined ? undefined : timeFor(active);
  const stop = useCallback(() => setActive(undefined), []);

  useEffect(() => {
    if (time === undefined) return;
    const timer = setTimeout(stop, time);
    return () => clearTimeout(timer);
  }, [active, time, stop]);

  const start = (id: Id) => {
    if (!reducedMotion) setActive(id);
  };
  return { active, start, stop };
}
