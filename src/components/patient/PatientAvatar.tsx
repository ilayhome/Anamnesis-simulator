import { memo } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';
import Svg, { G, Path, Rect } from 'react-native-svg';

import { clinic, inked, tone } from '@/components/drawing/comic';
import { shaded, Shading } from '@/components/drawing/Shading';
import { colors } from '@/theme';
import type { PatientAppearance } from '@/presentation/patientAppearance';

import { ShirtFront } from './Clothes';
import { expressions, type Expression } from './expressions';
import { Face, HairBehind, skinOf } from './PatientHead';
import { usePatientMotion } from './usePatientMotion';

interface Props {
  appearance: PatientAppearance;
  size: number;
  /** Pauses all movement, e.g. while another screen covers this one. */
  paused?: boolean;
}

/** A living portrait, drawn in a 200 x 200 box. Lists use `PatientPortrait`. */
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
          <Shoulders appearance={appearance} expression={expression} />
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

/**
 * The same portrait without movement, as one drawing. On Android every moving
 * part redraws its whole picture, which is too much for a scrolling list.
 */
export const PatientPortrait = memo(function PatientPortrait({ appearance, size }: Omit<Props, 'paused'>) {
  const expression: Expression = expressions[appearance.expression.stable];
  const { depth } = expression.breath;
  return (
    <View
      style={[styles.frame, { width: size, height: size, borderRadius: size / 2 }]}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <Svg width={size} height={size} viewBox="0 0 200 200">
        <G transform={`translate(0 ${depth * 0.5})`}><HairBehind appearance={appearance} /></G>
        <G transform={`translate(0 ${depth})`}><Shoulders appearance={appearance} expression={expression} /></G>
        <G transform={`translate(0 ${depth * 0.5})`}><Face appearance={appearance} expression={expression} /></G>
      </Svg>
    </View>
  );
});

function Shoulders({ appearance, expression }: { appearance: PatientAppearance; expression: Expression }) {
  return (
    <>
      <Shading color={appearance.shirt} />
      <Rect x={84} y={126} width={32} height={44} fill={tone(skinOf(appearance, expression), -0.18)} />
      <Path d="M20 224c0-46 26-62 62-68q18 22 36 0c36 6 62 22 62 68z" fill={shaded(appearance.shirt)} {...inked} />
      <G transform="translate(0 160)"><ShirtFront appearance={appearance} /></G>
    </>
  );
}

const styles = StyleSheet.create({
  frame: { overflow: 'hidden', backgroundColor: clinic.wall, borderWidth: 1, borderColor: colors.border },
});
