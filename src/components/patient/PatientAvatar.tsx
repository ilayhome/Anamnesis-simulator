import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedProps,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import Svg, { Circle, Ellipse, Path, Rect } from 'react-native-svg';

import type { PatientAppearance } from '@/presentation/patientAppearance';
import { colors } from '@/theme';
import type { Condition } from '@/types/medicalCase';

import { expressions, type Expression } from './expressions';

const AnimatedEllipse = Animated.createAnimatedComponent(Ellipse);

const INK = '#2B1D17';
/** Zero-length strokes with round ends draw as dots. */
const RASH = 'M70 104h.1M78 114h.1M66 92h.1M130 104h.1M122 115h.1M134 92h.1M92 134h.1M110 133h.1';
const PALE_SKIN = '#EBCDB8';

interface Props {
  appearance: PatientAppearance;
  size: number;
  condition?: Condition;
  /** Moves the mouth. */
  talking?: boolean;
  /** Pauses all movement, e.g. while another screen covers this one. */
  paused?: boolean;
}

/** Decorative 2D patient, drawn in a 200 x 200 box. */
export function PatientAvatar({ appearance, size, condition = 'stable', talking = false, paused = false }: Props) {
  const expression: Expression = expressions[appearance.expression[condition]];
  const { duration, depth } = expression.breath;
  const skin = expression.pale ? PALE_SKIN : appearance.skin;
  const breath = useLoop(paused, () =>
    withRepeat(withTiming(1, { duration: duration / 2, easing: Easing.inOut(Easing.sin) }), -1, true), duration);
  const blink = useLoop(paused, () =>
    withRepeat(
      withSequence(
        withDelay(2600, withTiming(1, { duration: 90 })),
        withTiming(0, { duration: 130 }),
        withDelay(3900, withTiming(1, { duration: 90 })),
        withTiming(0, { duration: 130 }),
      ),
      -1,
    ));
  const speech = useLoop(paused || !talking, () =>
    withRepeat(withSequence(withTiming(1, { duration: 130 }), withTiming(0.2, { duration: 110 })), -1, true));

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
      {appearance.hairstyle === 'long' && (
        <Animated.View style={[StyleSheet.absoluteFill, headStyle]}>
          <Svg {...layer}>
            <Path d="M50 84C48 26 152 26 150 84c0 30 4 56 10 78H40c6-22 10-48 10-78z" fill={appearance.hair} />
          </Svg>
        </Animated.View>
      )}
      <Animated.View style={[StyleSheet.absoluteFill, bodyStyle]}>
        <Svg {...layer}>
          <Rect x={84} y={126} width={32} height={40} rx={14} fill={skin} />
          <Path d="M24 220c0-46 24-62 58-66 6 12 30 12 36 0 34 4 58 20 58 66z" fill={appearance.shirt} />
        </Svg>
      </Animated.View>
      <Animated.View style={[StyleSheet.absoluteFill, headStyle]}>
        <Svg {...layer}>
          <Circle cx={57} cy={94} r={9} fill={skin} />
          <Circle cx={143} cy={94} r={9} fill={skin} />
          <Ellipse cx={100} cy={92} rx={43} ry={50} fill={skin} />
          {appearance.rash && (
            <Path d={RASH} stroke={colors.blood} strokeWidth={7} strokeLinecap="round" opacity={0.55} />
          )}
          {appearance.hairstyle === 'short' ? (
            <Path d="M55 88C48 34 84 26 104 30c34-4 48 24 41 58-4-14-8-22-16-28-20 8-44 6-58-2-8 8-12 16-16 30z" fill={appearance.hair} />
          ) : (
            <Path d="M55 92C50 40 80 32 100 34c20-2 50 6 45 58-6-24-18-36-34-42-12 18-36 26-46 26-6 4-8 8-10 16z" fill={appearance.hair} />
          )}
          <Eyebrows lift={expression.browLift} />
          <Eye cx={82} opening={expression.eyeOpening} blink={blink} />
          <Eye cx={118} opening={expression.eyeOpening} blink={blink} />
          <Path d="M100 96q-5 9 1 11" stroke={INK} strokeWidth={2} strokeOpacity={0.45} strokeLinecap="round" fill="none" />
          {talking || expression.openMouth ? (
            <OpenMouth movement={talking ? speech : breath} />
          ) : (
            <Path d={expression.mouth} stroke={INK} strokeWidth={3} strokeLinecap="round" fill="none" />
          )}
          {expression.sweating && (
            <Path d="M136 62c5 7 7 10 7 13a7 7 0 0 1-14 0c0-3 2-6 7-13z" fill={colors.oxygenTrace} opacity={0.9} />
          )}
        </Svg>
      </Animated.View>
    </View>
  );
}

/** Runs an endless animation while not paused, and returns to rest otherwise. */
function useLoop(paused: boolean, createLoop: () => number, restartKey = 0): SharedValue<number> {
  const value = useSharedValue(0);
  useEffect(() => {
    if (paused) return;
    value.set(createLoop());
    return () => {
      cancelAnimation(value);
      value.set(0);
    };
    // The loop itself never changes; only its speed can.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, paused, restartKey]);
  return value;
}

function Eyebrows({ lift }: { lift: number }) {
  return (
    <Path
      d={`M71 74Q80 ${69 - lift / 2} 91 ${73 - lift}M129 74Q120 ${69 - lift / 2} 109 ${73 - lift}`}
      stroke={INK}
      strokeWidth={4}
      strokeLinecap="round"
      fill="none"
    />
  );
}

function Eye({ cx, opening, blink }: { cx: number; opening: number; blink: SharedValue<number> }) {
  const white = useAnimatedProps(() => ({ ry: 0.8 + 7 * opening * (1 - blink.get()) }));
  const pupil = useAnimatedProps(() => ({ ry: Math.min(4.5, 0.8 + 6 * opening * (1 - blink.get())) }));
  return (
    <>
      <AnimatedEllipse cx={cx} cy={90} rx={8} fill="#FFFFFF" stroke={INK} strokeWidth={1.5} animatedProps={white} />
      <AnimatedEllipse cx={cx} cy={90} rx={4.5} fill={INK} animatedProps={pupil} />
    </>
  );
}

function OpenMouth({ movement }: { movement: SharedValue<number> }) {
  const shape = useAnimatedProps(() => ({ ry: 3 + movement.get() * 5 }));
  return <AnimatedEllipse cx={100} cy={122} rx={9} fill="#7A2E2E" stroke={INK} strokeWidth={2} animatedProps={shape} />;
}

const styles = StyleSheet.create({
  frame: { overflow: 'hidden', backgroundColor: colors.surfaceRaised },
});
