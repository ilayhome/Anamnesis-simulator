import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withDelay, withTiming, type SharedValue } from 'react-native-reanimated';

import { colors } from '@/theme';

const PIECES = 14;
const palette = [colors.accent, colors.warning, colors.oxygenTrace, colors.breathingTrace];

/** Confetti that flies out once from the center of its parent. */
export function Burst({ radius = 110, delay = 0 }: { radius?: number; delay?: number }) {
  const progress = useSharedValue(0);
  useEffect(() => {
    progress.set(withDelay(delay, withTiming(1, { duration: 1100, easing: Easing.out(Easing.cubic) })));
  }, [progress, delay]);
  return (
    <View pointerEvents="none" style={styles.center}>
      {Array.from({ length: PIECES }, (_, index) => (
        <Piece key={index} index={index} radius={radius} progress={progress} />
      ))}
    </View>
  );
}

function Piece({ index, radius, progress }: { index: number; radius: number; progress: SharedValue<number> }) {
  const angle = (index / PIECES) * 2 * Math.PI;
  const distance = radius * (index % 2 ? 1 : 0.7);
  const style = useAnimatedStyle(() => {
    const p = progress.get();
    return {
      opacity: p === 0 ? 0 : 1 - p ** 3,
      transform: [
        { translateX: Math.cos(angle) * distance * p },
        { translateY: Math.sin(angle) * distance * p + 24 * p * p },
        { rotate: `${p * 300}deg` },
      ],
    };
  });
  return <Animated.View style={[styles.piece, { backgroundColor: palette[index % palette.length] }, style]} />;
}

const styles = StyleSheet.create({
  center: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center' },
  piece: { position: 'absolute', width: 8, height: 12, borderRadius: 2 },
});
