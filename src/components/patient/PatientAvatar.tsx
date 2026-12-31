import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';
import Svg, { Path, Rect } from 'react-native-svg';

import type { PatientAppearance } from '@/presentation/patientAppearance';
import { colors } from '@/theme';

import { expressions, type Expression } from './expressions';
import { Face, HairBehind, skinOf } from './PatientHead';
import { usePatientMotion } from './usePatientMotion';

interface Props {
  appearance: PatientAppearance;
  size: number;
  /** Pauses all movement, e.g. while another screen covers this one. */
  paused?: boolean;
}

/** Decorative portrait on the case list, drawn in a 200 x 200 box. */
export function PatientAvatar({ appearance, size, paused = false }: Props) {
  const expression: Expression = expressions[appearance.expression.stable];
  const { depth } = expression.breath;
  const motion = usePatientMotion(expression, { paused });
  const { breath } = motion;

  const scale = size / 200;
  // Shoulders rise with each breath, and the head follows a little. They start
  // lowered, so the bottom edge of the drawing never shows.
  const bodyStyle = useAnimatedStyle(() => ({ transform: [{ translateY: (1 - breath.get()) * depth * scale }] }));
  const headStyle = useAnimatedStyle(() => ({ transform: [{ translateY: (1 - breath.get()) * depth * 0.5 * scale }] }));

  const layer = { width: size, height: size, viewBox: '0 0 200 200' };
  return (
    <View
      style={[styles.frame, { width: size, height: size, borderRadius: size / 2 }]}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <Animated.View style={[StyleSheet.absoluteFill, headStyle]}>
        <Svg {...layer}>
          <HairBehind appearance={appearance} />
        </Svg>
      </Animated.View>
      <Animated.View style={[StyleSheet.absoluteFill, bodyStyle]}>
        <Svg {...layer}>
          <Rect x={84} y={126} width={32} height={40} rx={14} fill={skinOf(appearance, expression)} />
          <Path d="M24 220c0-46 24-62 58-66 6 12 30 12 36 0 34 4 58 20 58 66z" fill={appearance.shirt} />
        </Svg>
      </Animated.View>
      <Animated.View style={[StyleSheet.absoluteFill, headStyle]}>
        <Svg {...layer}>
          <Face appearance={appearance} expression={expression} motion={motion} />
        </Svg>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  frame: { overflow: 'hidden', backgroundColor: colors.surfaceRaised },
});
