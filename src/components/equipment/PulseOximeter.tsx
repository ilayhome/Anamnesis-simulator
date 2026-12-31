import { StyleSheet, View } from 'react-native';
import Animated, { interpolate, useAnimatedProps, useAnimatedStyle } from 'react-native-reanimated';
import { Path, Rect, Text } from 'react-native-svg';

import { detail, inked } from '@/components/drawing/comic';
import { colors } from '@/theme';

import { Canvas, CANVAS_SIZE } from './Canvas';
import type { DeviceProps } from './devices';
import { READY, ScreenReading } from './ScreenReading';

const AnimatedRect = Animated.createAnimatedComponent(Rect);

const SHELL = '#E8EDF5';
const SHELL_SHADE = '#9AA8C2';

/** Part of the animation in which the device slides onto the finger. */
const ATTACHED = 0.2;

/** A finger-clip oximeter. Its screen shows the real readings, like the actual device. */
export function PulseOximeter({ progress, readings }: DeviceProps) {
  const slide = useAnimatedStyle(() => {
    const y = interpolate(progress.get(), [0, ATTACHED, 1], [-46, 0, 0]);
    return { opacity: interpolate(progress.get(), [0, ATTACHED / 2, 1], [0, 1, 1]), transform: [{ translateY: y }] };
  });
  const pulseBar = useAnimatedProps(() => {
    const beat = progress.get() < READY ? 0 : Math.abs(Math.sin(progress.get() * 18));
    return { y: 66 - 38 * beat, height: 2 + 38 * beat };
  });

  return (
    <View>
      <Canvas>
        {/* The outline of the whole hand first, then the hand itself without lines between its parts. */}
        <Hand outlined />
        <Hand />
        <Path d="M115 122v26M140 124v26M162 134v18M92 118q7 4 14 0" {...detail} />
      </Canvas>
      <Animated.View style={[styles.device, slide]}>
        <Canvas transparent>
          <Rect x={64} y={4} width={70} height={104} rx={20} fill={SHELL} {...inked} />
          <Rect x={70} y={10} width={58} height={92} rx={15} fill={SHELL_SHADE} />
          <Rect x={75} y={16} width={48} height={62} rx={5} fill={colors.monitorScreen} {...inked} strokeWidth={3} />
          <Rect x={89} y={84} width={20} height={11} rx={4} fill={SHELL} {...inked} strokeWidth={2.5} />
          <AnimatedRect x={116} width={3} rx={1.5} fill={colors.accent} animatedProps={pulseBar} />
          {/* Centered, because "start" flips sides inside the RTL layout. */}
          <Text x={96} y={27} fontSize={8} textAnchor="middle" fill={colors.warning}>SpO2</Text>
          <Text x={96} y={57} fontSize={8} textAnchor="middle" fill={colors.warning}>PR bpm</Text>
          <ScreenReading progress={progress} x={96} y={46} size={21} color={colors.oxygenTrace} value={readings['vital.oxygenSaturation']} />
          <ScreenReading progress={progress} x={96} y={74} size={18} color={colors.oxygenTrace} value={readings['vital.heartRate']} />
        </Canvas>
      </Animated.View>
    </View>
  );
}

function Hand({ outlined = false }: { outlined?: boolean }) {
  const look = outlined ? { fill: colors.skin, ...inked, strokeWidth: 8 } : { fill: colors.skin };
  return (
    <>
      <Path d="M86 190C60 178 44 150 38 138c-5-10 8-18 16-9 10 11 20 22 32 26z" {...look} />
      <Rect x={82} y={40} width={34} height={130} rx={17} {...look} />
      <Rect x={114} y={104} width={27} height={80} rx={13} {...look} />
      <Rect x={139} y={110} width={25} height={74} rx={12} {...look} />
      <Rect x={161} y={124} width={22} height={62} rx={11} {...look} />
      <Path d="M82 146h101v30c0 14-8 24-20 24H98c-10 0-16-10-16-24z" {...look} />
    </>
  );
}

const styles = StyleSheet.create({
  device: { position: 'absolute', top: 0, width: CANVAS_SIZE, height: CANVAS_SIZE },
});
