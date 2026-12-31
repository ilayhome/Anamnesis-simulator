import { useCallback, useEffect, useState } from 'react';
import { useReducedMotion } from 'react-native-reanimated';

import { deviceDuration, type DeviceId } from './devices';

/**
 * Plays an equipment animation for one action at a time. The action itself is
 * recorded immediately; the caller only hides its result while `active`.
 */
export function useEquipmentRun<Id extends string>(deviceFor: (id: Id) => DeviceId) {
  const [active, setActive] = useState<Id>();
  const reducedMotion = useReducedMotion();
  const time = active === undefined ? undefined : deviceDuration(deviceFor(active));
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
