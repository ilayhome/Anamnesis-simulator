import Animated, { useAnimatedProps, type SharedValue } from 'react-native-reanimated';
import { G, Text } from 'react-native-svg';

const AnimatedG = Animated.createAnimatedComponent(G);

/** Part of the animation after which a device shows its result. */
export const READY = 0.45;

interface Props {
  progress: SharedValue<number>;
  /** Horizontal center, and text baseline. */
  x: number;
  y: number;
  size: number;
  color: string;
  value?: string;
}

/** Text on a device screen: blinks "--" while measuring, then shows the value. */
export function ScreenReading({ progress, x, y, size, color, value = '--' }: Props) {
  const searching = useAnimatedProps(() => ({
    opacity: progress.get() < READY && (progress.get() * 16) % 1 < 0.6 ? 1 : 0,
  }));
  const ready = useAnimatedProps(() => ({ opacity: progress.get() < READY ? 0 : 1 }));
  const text = { x, y, fontSize: size, fontWeight: '700', textAnchor: 'middle', fill: color } as const;
  return (
    <>
      <AnimatedG animatedProps={searching}>
        <Text {...text}>--</Text>
      </AnimatedG>
      <AnimatedG animatedProps={ready}>
        <Text {...text}>{value}</Text>
      </AnimatedG>
    </>
  );
}
