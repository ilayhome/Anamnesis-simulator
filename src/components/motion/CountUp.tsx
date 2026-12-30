import { useEffect, useState } from 'react';
import { Text, type StyleProp, type TextStyle } from 'react-native';
import { Easing, useAnimatedReaction, useSharedValue, withTiming } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { duration } from '@/theme/motion';

interface Props {
  value: number;
  style?: StyleProp<TextStyle>;
}

/** Counts from zero to `value`. Screen readers get the final value at once. */
export function CountUp({ value, style }: Props) {
  const progress = useSharedValue(0);
  const [shown, setShown] = useState(0);

  useEffect(() => {
    progress.set(withTiming(value, { duration: duration.reveal, easing: Easing.out(Easing.cubic) }));
  }, [progress, value]);

  useAnimatedReaction(
    () => Math.round(progress.get()),
    (current, previous) => {
      if (current !== previous) scheduleOnRN(setShown, current);
    },
  );

  return (
    <Text accessibilityLabel={String(value)} style={style}>
      {shown}
    </Text>
  );
}
