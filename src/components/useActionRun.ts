import { useCallback, useEffect, useState } from 'react';
import { useReducedMotion } from 'react-native-reanimated';

/**
 * Plays the animation of one action at a time; several actions follow each
 * other. The action itself is recorded immediately; the caller only hides its
 * result while `active`. With reduced motion only what is `worthSeeing` is
 * shown, as a still picture.
 */
export function useActionRun<Id extends string>(timeFor: (id: Id) => number, worthSeeing: (id: Id) => boolean = () => false) {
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
    setQueue(reducedMotion ? ids.filter(worthSeeing) : ids);
  };
  return { active, start, stop };
}
