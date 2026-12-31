import { useCallback, useEffect, useState } from 'react';
import { useReducedMotion } from 'react-native-reanimated';

/**
 * Plays the animation of one action at a time; several actions follow each
 * other. The action itself is recorded immediately; the caller only hides its
 * result while `active`.
 */
export function useActionRun<Id extends string>(timeFor: (id: Id) => number) {
  const [queue, setQueue] = useState<Id[]>([]);
  const active: Id | undefined = queue[0];
  const reducedMotion = useReducedMotion();
  const time = active === undefined ? undefined : timeFor(active);
  const stop = useCallback(() => setQueue((all) => all.slice(1)), []);

  useEffect(() => {
    if (time === undefined) return;
    const timer = setTimeout(stop, time);
    return () => clearTimeout(timer);
  }, [active, time, stop]);

  const start = (...ids: Id[]) => {
    if (!reducedMotion) setQueue(ids);
  };
  return { active, start, stop };
}
