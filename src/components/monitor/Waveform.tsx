import { useEffect, useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Line, Path } from 'react-native-svg';

import { colors } from '@/theme';

import { wavePath, type Wave } from './waves';

const HEIGHT = 44;

interface Props {
  wave: Wave;
  color: string;
  /** Cycles per minute. Without it, an idle dashed line is shown. */
  rate?: number;
  /** Points per second. */
  speed: number;
}

/** The path is drawn once and only its container moves, so it stays cheap on Android. */
export function Waveform({ wave, color, rate, speed }: Props) {
  const [width, setWidth] = useState(0);
  const offset = useSharedValue(0);
  const cycleSeconds = rate ? 60 / rate : 0;
  const cycleWidth = cycleSeconds * speed;
  const cycles = cycleWidth ? Math.ceil(width / cycleWidth) + 1 : 0;
  const path = useMemo(() => wavePath(wave, cycleWidth, cycles, HEIGHT), [wave, cycleWidth, cycles]);

  useEffect(() => {
    offset.set(0);
    if (cycleWidth) {
      const cycle = withTiming(-cycleWidth, { duration: cycleSeconds * 1000, easing: Easing.linear });
      offset.set(withRepeat(cycle, -1));
    }
    return () => cancelAnimation(offset);
  }, [offset, cycleWidth, cycleSeconds]);

  const moving = useAnimatedStyle(() => ({ transform: [{ translateX: offset.get() }] }));

  return (
    <View style={styles.window} onLayout={({ nativeEvent }) => setWidth(nativeEvent.layout.width)}>
      {width > 0 && !cycles && (
        <Svg width={width} height={HEIGHT}>
          <Line x1={0} x2={width} y1={HEIGHT * 0.75} y2={HEIGHT * 0.75} stroke={colors.border} strokeWidth={2} strokeDasharray="4 6" />
        </Svg>
      )}
      {width > 0 && cycles > 0 && (
        <Animated.View style={[{ width: cycles * cycleWidth }, moving]}>
          <Svg width={cycles * cycleWidth} height={HEIGHT}>
            <Path d={path} stroke={color} strokeWidth={2} strokeLinejoin="round" fill="none" />
          </Svg>
        </Animated.View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  // Time runs left to right on a monitor, also inside the RTL layout.
  window: { flex: 1, height: HEIGHT, overflow: 'hidden', direction: 'ltr' },
});
