import { useCallback, useEffect, useState } from 'react';
import { useReducedMotion } from 'react-native-reanimated';

import { duration } from '@/theme/motion';

/**
 * Plays an equipment animation for one action at a time. The action itself is
 * recorded immediately; the caller only hides its result while `active`.
 */
export function useEquipmentRun<Id extends string>() {
  const [active, setActive] = useState<Id>();
  const reducedMotion = useReducedMotion();
  const stop = useCallback(() => setActive(undefined), []);

  useEffect(() => {
    if (active === undefined) return;
    const timer = setTimeout(stop, duration.equipment);
    return () => clearTimeout(timer);
  }, [active, stop]);

  const start = (id: Id) => {
    if (!reducedMotion) setActive(id);
  };
  return { active, start, stop };
}
