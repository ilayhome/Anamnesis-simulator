import type { ReactNode } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { duration, MAX_STAGGERED_ITEMS, STAGGER_MS } from '@/theme/motion';

interface Props {
  /** Position in the list; later items appear slightly later. */
  index?: number;
  style?: StyleProp<ViewStyle>;
  children: ReactNode;
}

export function FadeInItem({ index = 0, style, children }: Props) {
  const delay = Math.min(index, MAX_STAGGERED_ITEMS) * STAGGER_MS;
  return (
    <Animated.View entering={FadeInDown.duration(duration.normal).delay(delay)} style={style}>
      {children}
    </Animated.View>
  );
}
