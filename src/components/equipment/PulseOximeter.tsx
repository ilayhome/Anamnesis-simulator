import { StyleSheet, View } from 'react-native';
import Animated, { interpolate, useAnimatedProps, useAnimatedStyle } from 'react-native-reanimated';
import { G, Path, Rect, Text } from 'react-native-svg';

import { colors } from '@/theme';

import { Canvas, CANVAS_SIZE } from './Canvas';
import type { DeviceProps } from './devices';

const AnimatedG = Animated.createAnimatedComponent(G);
const AnimatedRect = Animated.createAnimatedComponent(Rect);

const SKIN_SHADE = '#C98F68';
const SHELL = '#E8EDF5';
const SHELL_SHADE = '#9AA8C2';

/** Parts of the animation: the device slides on, searches for a pulse, then shows the readings. */
const ATTACHED = 0.2;
const READY = 0.45;

/** A finger-clip oximeter. Its screen shows the real readings, like the actual device. */
export function PulseOximeter({ progress, readings }: DeviceProps) {
  const slide = useAnimatedStyle(() => {
    const y = interpolate(progress.get(), [0, ATTACHED, 1], [-46, 0, 0]);
    return { opacity: interpolate(progress.get(), [0, ATTACHED / 2, 1], [0, 1, 1]), transform: [{ translateY: y }] };
  });
  const searching = useAnimatedProps(() => {
    const visible = progress.get() > ATTACHED && progress.get() < READY;
    return { opacity: visible && (progress.get() * 16) % 1 < 0.6 ? 1 : 0 };
  });
  const values = useAnimatedProps(() => ({ opacity: progress.get() < READY ? 0 : 1 }));
  const pulseBar = useAnimatedProps(() => {
    const beat = progress.get() < READY ? 0 : Math.abs(Math.sin(progress.get() * 18));
    return { y: 66 - 38 * beat, height: 2 + 38 * beat };
  });

  return (
    <View>
      <Canvas>
        <Path d="M86 190C60 178 44 150 38 138c-5-10 8-18 16-9 10 11 20 22 32 26z" fill={colors.skin} />
        <Rect x={82} y={40} width={34} height={130} rx={17} fill={colors.skin} />
        <Rect x={114} y={104} width={27} height={80} rx={13} fill={colors.skin} />
        <Rect x={139} y={110} width={25} height={74} rx={12} fill={colors.skin} />
        <Rect x={161} y={124} width={22} height={62} rx={11} fill={colors.skin} />
        <Path d="M82 146h101v30c0 14-8 24-20 24H98c-10 0-16-10-16-24z" fill={colors.skin} />
        <Path d="M115 122v26M140 124v26M162 134v18M92 118q7 4 14 0" stroke={SKIN_SHADE} strokeWidth={2} strokeLinecap="round" fill="none" />
      </Canvas>
      <Animated.View style={[styles.device, slide]}>
        <Canvas>
          <Rect x={64} y={4} width={70} height={104} rx={20} fill={SHELL} />
          <Rect x={70} y={10} width={58} height={92} rx={15} fill={SHELL_SHADE} />
          <Rect x={75} y={16} width={48} height={62} rx={5} fill={colors.monitorScreen} />
          <Rect x={89} y={84} width={20} height={11} rx={4} fill={SHELL} />
          <AnimatedRect x={116} width={3} rx={1.5} fill={colors.accent} animatedProps={pulseBar} />
          {/* Centered, because "start" flips sides inside the RTL layout. */}
          <Text x={96} y={27} fontSize={8} textAnchor="middle" fill={colors.warning}>SpO2</Text>
          <Text x={96} y={57} fontSize={8} textAnchor="middle" fill={colors.warning}>PR bpm</Text>
          <AnimatedG animatedProps={searching}>
            <Text x={96} y={44} fontSize={18} fontWeight="700" textAnchor="middle" fill={colors.oxygenTrace}>--</Text>
            <Text x={96} y={73} fontSize={16} fontWeight="700" textAnchor="middle" fill={colors.oxygenTrace}>--</Text>
          </AnimatedG>
          <AnimatedG animatedProps={values}>
            <Text x={96} y={46} fontSize={21} fontWeight="700" textAnchor="middle" fill={colors.oxygenTrace}>
              {readings['vital.oxygenSaturation'] ?? '--'}
            </Text>
            <Text x={96} y={74} fontSize={18} fontWeight="700" textAnchor="middle" fill={colors.oxygenTrace}>
              {readings['vital.heartRate'] ?? '--'}
            </Text>
          </AnimatedG>
        </Canvas>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  device: { position: 'absolute', top: 0, width: CANVAS_SIZE, height: CANVAS_SIZE },
});
