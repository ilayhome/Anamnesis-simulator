import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedProps,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import Svg, { Circle, G, Line, Path, Rect } from 'react-native-svg';

import type { TreatmentId } from '@/engine/managementActions';
import type { PatientAppearance } from '@/presentation/patientAppearance';
import { colors } from '@/theme';
import type { Condition } from '@/types/medicalCase';

import { expressions, type Expression } from './expressions';
import { Face, HairBehind, skinOf } from './PatientHead';
import { poses, type Pose } from './poses';
import { useLoop, usePatientMotion } from './usePatientMotion';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);
const AnimatedLine = Animated.createAnimatedComponent(Line);
const AnimatedPath = Animated.createAnimatedComponent(Path);

const WIDTH = 480;
const HEIGHT = 190;
const FLOOR_HEIGHT = 22;
/** Part of the scene's height that is floor. */
export const FLOOR = FLOOR_HEIGHT / HEIGHT;
/** Places the 200 x 200 head above the shoulders. */
const HEAD_POSITION = 'translate(190 2) scale(0.5)';
const LINEN = '#DCE6F5';

interface Props {
  appearance: PatientAppearance;
  condition: Condition;
  talking: boolean;
  /** Treatments that are visible on the patient, such as an oxygen mask. */
  given: readonly TreatmentId[];
  /** Simulated time, for the clock on the wall. */
  minutes: number;
  height: number;
}

/** The patient on a bed in the clinic. Shows posture and given treatments, never a measurement or a finding. */
export function PatientScene({ appearance, condition, talking, given, minutes, height }: Props) {
  const expression: Expression = expressions[appearance.expression[condition]];
  const pose: Pose = poses[appearance.pose[condition]];
  const skin = skinOf(appearance, expression);
  const motion = usePatientMotion(expression, { talking });
  const { breath, speech } = motion;
  const { depth } = expression.breath;
  const scale = height / HEIGHT;

  const tilt = useLoop(false, () => withRepeat(withTiming(1, { duration: 3700, easing: Easing.inOut(Easing.sin) }), -1, true));
  const drop = useSharedValue(pose.headDrop ?? 0);
  useEffect(() => drop.set(withTiming(pose.headDrop ?? 0, { duration: 600 })), [drop, pose]);
  const headStyle = useAnimatedStyle(() => ({
    transform: [
      { translateY: ((1 - breath.get()) * depth * 0.4 + drop.get() + speech.get() * 1.2) * scale },
      { rotate: `${(tilt.get() - 0.5) * 3}deg` },
    ],
  }));
  const bodyStyle = useAnimatedStyle(() => ({ transform: [{ translateY: (1 - breath.get()) * depth * 0.6 * scale }] }));

  const sway = useLoop(
    pose.sway === undefined,
    () => withRepeat(withTiming(1, { duration: pose.sway?.duration ?? 1000, easing: Easing.inOut(Easing.sin) }), -1, true),
    pose.sway?.duration,
  );
  const swayOf = (arm: 'left' | 'right') =>
    pose.sway && (pose.sway.arm === arm || pose.sway.arm === 'both') ? pose.sway.by : ([0, 0] as const);

  const has = (treatment: TreatmentId) => given.includes(treatment);
  const layer = { width: WIDTH * scale, height, viewBox: `0 0 ${WIDTH} ${HEIGHT}` };
  const arm = { sway, skin, shirt: appearance.shirt, rash: appearance.rash };
  return (
    <View style={{ width: layer.width, height }}>
      <Svg {...layer}>
        <Room minutes={minutes} />
        {/* Raised back of the bed, and a pillow. */}
        <Rect x={150} y={36} width={180} height={150} rx={18} fill={colors.border} />
        <Rect x={176} y={26} width={128} height={76} rx={22} fill={LINEN} />
        <Path d="M190 90q50 14 100 0" stroke={colors.textMuted} strokeWidth={2} strokeOpacity={0.6} fill="none" />
      </Svg>

      <Animated.View style={[StyleSheet.absoluteFill, headStyle]}>
        <Svg {...layer}>
          <G transform={HEAD_POSITION}>
            <HairBehind appearance={appearance} />
          </G>
        </Svg>
      </Animated.View>

      <Animated.View style={[StyleSheet.absoluteFill, bodyStyle]}>
        <Svg {...layer}>
          <Rect x={230} y={62} width={20} height={34} rx={8} fill={skin} />
          <Path d="M230 80q10 7 20 0v5q-10 7-20 0z" fill="#000000" opacity={0.12} />
          <Path d="M186 200l-2-84c0-18 14-26 42-30 6 9 22 9 28 0 28 4 42 12 42 30l-2 84z" fill={appearance.shirt} />
          <Path d="M226 86c4 12 24 12 28 0M200 124l4 60M280 124l-4 60" stroke="#000000" strokeOpacity={0.18} strokeWidth={2.5} fill="none" />
          {has('treat.cooling') && <CoolPacks />}
        </Svg>
      </Animated.View>

      <Animated.View style={[StyleSheet.absoluteFill, headStyle]}>
        <Svg {...layer}>
          <G transform={HEAD_POSITION}>
            <Face
              appearance={appearance}
              expression={expression}
              motion={motion}
              talking={talking}
              oxygenMask={has('treat.oxygen')}
            />
          </G>
        </Svg>
      </Animated.View>

      <View style={StyleSheet.absoluteFill}>
        <Svg {...layer}>
          {/* Blanket. */}
          <Path d="M132 190v-8q40-16 108-10t108 10v8z" fill={LINEN} />
          <Path d="M176 190q8-8 20-10M284 190q-2-6-16-9" stroke={colors.textMuted} strokeWidth={2} strokeOpacity={0.6} fill="none" />
          <Arm {...arm} shoulder={[196, 106]} pose={pose.left} by={swayOf('left')} />
          <Arm {...arm} shoulder={[284, 106]} pose={pose.right} by={swayOf('right')} splint={has('treat.immobilization')} />
          {has('treat.intravenousAccess') && <Drip />}
        </Svg>
      </View>
    </View>
  );
}

interface ArmProps {
  shoulder: readonly [number, number];
  pose: Pose['left'];
  by: readonly [number, number];
  sway: SharedValue<number>;
  skin: string;
  shirt: string;
  rash?: boolean;
  splint?: boolean;
}

function Arm({ shoulder: [sx, sy], pose, by: [dx, dy], sway, skin, shirt, rash, splint }: ArmProps) {
  // Four numbers in one value, so a change of posture moves the whole arm together.
  const joints = useSharedValue([...pose.elbow, ...pose.hand]);
  useEffect(() => {
    joints.set(withTiming([...pose.elbow, ...pose.hand], { duration: 700, easing: Easing.inOut(Easing.quad) }));
  }, [joints, pose]);

  const upper = useAnimatedProps(() => ({ x2: joints.get()[0], y2: joints.get()[1] }));
  const lower = useAnimatedProps(() => {
    const [ex, ey, hx, hy] = joints.get();
    return { x1: ex, y1: ey, x2: hx + dx * sway.get(), y2: hy + dy * sway.get() };
  });
  const hand = useAnimatedProps(() => ({
    cx: joints.get()[2] + dx * sway.get(),
    cy: joints.get()[3] + dy * sway.get(),
  }));
  /** Part of the forearm, between two fractions of its length. */
  const part = (from: number, to: number) => () => {
    'worklet';
    const [ex, ey, hx, hy] = joints.get();
    const x = hx + dx * sway.get() - ex;
    const y = hy + dy * sway.get() - ey;
    return { x1: ex + x * from, y1: ey + y * from, x2: ex + x * to, y2: ey + y * to };
  };
  const spots = useAnimatedProps(part(0.25, 0.8));
  const board = useAnimatedProps(part(0.25, 1));
  const straps = useAnimatedProps(part(0.35, 0.95));

  return (
    <>
      <AnimatedLine stroke={skin} strokeWidth={15} strokeLinecap="round" animatedProps={lower} />
      <AnimatedLine x1={sx} y1={sy} stroke={shirt} strokeWidth={24} strokeLinecap="round" animatedProps={upper} />
      <AnimatedLine x1={sx} y1={sy} stroke="#000000" strokeOpacity={0.1} strokeWidth={24} strokeLinecap="round" animatedProps={upper} />
      <AnimatedCircle r={10} fill={skin} stroke="#000000" strokeOpacity={0.15} strokeWidth={1.5} animatedProps={hand} />
      {rash && <AnimatedLine stroke={colors.blood} strokeOpacity={0.55} strokeWidth={5} strokeLinecap="round" strokeDasharray="0.1 9" animatedProps={spots} />}
      {splint && (
        <>
          <AnimatedLine stroke={LINEN} strokeWidth={20} animatedProps={board} />
          <AnimatedLine stroke={colors.accent} strokeWidth={21} strokeDasharray="5 11" animatedProps={straps} />
        </>
      )}
    </>
  );
}

/** Window, cabinet, and a clock that follows the simulated time. */
function Room({ minutes }: { minutes: number }) {
  const angle = useSharedValue(minutes);
  useEffect(() => angle.set(withTiming(minutes, { duration: 600 })), [angle, minutes]);
  const hand = useAnimatedProps(() => {
    const radians = (angle.get() / 60) * 2 * Math.PI;
    return { x2: 96 + Math.sin(radians) * 15, y2: 44 - Math.cos(radians) * 15 };
  });
  return (
    <>
      <Rect x={360} y={18} width={84} height={72} rx={6} fill="#24407A" stroke={colors.border} strokeWidth={5} />
      <Circle cx={424} cy={38} r={8} fill={colors.text} opacity={0.75} />
      <Path d="M402 18v72M360 54h84" stroke={colors.border} strokeWidth={4} />
      <Rect x={368} y={122} width={76} height={50} rx={5} fill={colors.surfaceRaised} stroke={colors.border} strokeWidth={3} />
      <Path d="M368 146h76M400 134h12M400 158h12" stroke={colors.border} strokeWidth={3} strokeLinecap="round" />
      <Path d="M384 122v-12h12v12M414 122v-18h9v18" fill={colors.accent} opacity={0.6} />
      <Circle cx={96} cy={44} r={23} fill={colors.text} stroke={colors.border} strokeWidth={4} />
      <Path d="M96 26v4M96 58v4M78 44h4M110 44h4" stroke={colors.border} strokeWidth={2.5} strokeLinecap="round" />
      <AnimatedLine x1={96} y1={44} stroke={colors.background} strokeWidth={3} strokeLinecap="round" animatedProps={hand} />
      <Circle cx={96} cy={44} r={2.5} fill={colors.background} />
    </>
  );
}

function CoolPacks() {
  const mist = useLoop(false, () => withRepeat(withTiming(1, { duration: 2400 }), -1));
  const rising = useAnimatedProps(() => {
    const y = 104 - mist.get() * 16;
    return { d: `M206 ${y}q4-5 0-10M240 ${y + 16}q4-5 0-10M274 ${y}q4-5 0-10`, opacity: 0.9 * (1 - mist.get()) };
  });
  return (
    <>
      {[194, 228, 262].map((x, index) => (
        <Rect key={x} x={x} y={index === 1 ? 122 : 106} width={24} height={18} rx={5} fill={colors.oxygenTrace} stroke="#FFFFFF" strokeWidth={2} />
      ))}
      <AnimatedPath stroke="#FFFFFF" strokeWidth={2.5} strokeLinecap="round" fill="none" animatedProps={rising} />
    </>
  );
}

function Drip() {
  const fall = useLoop(false, () => withRepeat(withTiming(1, { duration: 1100, easing: Easing.in(Easing.quad) }), -1));
  const drop = useAnimatedProps(() => ({ cy: 62 + fall.get() * 12, opacity: 1 - fall.get() * 0.5 }));
  return (
    <>
      <Path d="M344 184V14M330 14h28" stroke={colors.textMuted} strokeWidth={4} strokeLinecap="round" />
      <Rect x={324} y={20} width={22} height={36} rx={6} fill={colors.oxygenTrace} fillOpacity={0.55} stroke={colors.text} strokeWidth={2} />
      <Rect x={331} y={56} width={8} height={20} rx={3} fill="none" stroke={colors.text} strokeWidth={1.5} />
      <AnimatedCircle cx={335} r={2.5} fill={colors.oxygenTrace} animatedProps={drop} />
      <Path d="M335 76c0 50-14 62-34 72" stroke={colors.text} strokeWidth={2} fill="none" />
    </>
  );
}
