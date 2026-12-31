import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withDelay, withTiming } from 'react-native-reanimated';

import { colors, radius } from '@/theme';

interface Props {
  /** From 0 to 1. */
  progress: number;
  /** Where the animation starts. */
  from?: number;
  delay?: number;
}

/** Fills from the right in the RTL layout. */
export function ProgressBar({ progress, from = 0, delay = 0 }: Props) {
  const filled = useSharedValue(from);

  useEffect(() => {
    filled.set(withDelay(delay, withTiming(progress, { duration: 500, easing: Easing.out(Easing.cubic) })));
  }, [filled, progress, delay]);

  const barStyle = useAnimatedStyle(() => ({ width: `${filled.get() * 100}%` }));

  return (
    <View style={styles.track}>
      <Animated.View style={[styles.bar, barStyle]} />
    </View>
  );
}

const styles = StyleSheet.create({
  track: { flexDirection: 'row', height: 8, borderRadius: radius.pill, backgroundColor: colors.surfaceRaised },
  bar: { borderRadius: radius.pill, backgroundColor: colors.accent },
});
