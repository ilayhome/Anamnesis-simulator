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

import { clinic, detail, INK, INK_EDGE, inked, SHADOW_OPACITY } from '@/components/drawing/comic';
import type { TreatmentId } from '@/engine/managementActions';
import type { PatientAppearance } from '@/presentation/patientAppearance';
import type { Condition } from '@/types/medicalCase';

import { ShirtFront } from './Clothes';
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
/** The lower part of the wall has a darker color. */
export const WAINSCOT = 0.42;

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

/** The patient on an examination bed in the clinic. Shows posture and given treatments, never a measurement or a finding. */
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
        {/* Raised back of the bed, its paper sheet, and a pillow. */}
        <Rect x={150} y={38} width={180} height={160} rx={16} fill={clinic.bed} {...inked} />
        <Path d="M188 40h104v150H188z" fill={clinic.paper} {...inked} strokeWidth={2.5} />
        <Rect x={178} y={24} width={124} height={70} rx={20} fill="#FFFFFF" {...inked} />
        <Path d="M186 76q54 18 108 0" {...detail} strokeOpacity={0.4} />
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
          <Rect x={230} y={62} width={20} height={34} fill={skin} {...inked} strokeWidth={3} />
          <Path d="M186 204l-2-88c0-18 14-26 44-30q12 14 24 0c30 4 44 12 44 30l-2 88z" fill={appearance.shirt} {...inked} />
          <Path d="M262 88c22 4 32 12 32 28l-2 88h-24q6-60-6-116z" fill={INK} opacity={SHADOW_OPACITY} />
          <G transform="translate(180 90) scale(0.6)"><ShirtFront appearance={appearance} /></G>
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
          {/* Knees, over the front edge of the bed. */}
          <Rect x={136} y={180} width={208} height={20} rx={6} fill={clinic.bed} {...inked} />
          <Path d="M182 200v-14c0-26 54-26 56 0v14zM242 200v-14c2-26 56-26 56 0v14z" fill={appearance.trousers} {...inked} />
          <Path d="M196 184q14-10 28 0M256 184q14-10 28 0" {...detail} strokeOpacity={0.5} />
          <Arm {...arm} shoulder={[196, 106]} pose={pose.left} by={swayOf('left')} />
          <Arm {...arm} shoulder={[284, 106]} pose={pose.right} by={swayOf('right')} splint={has('treat.immobilization') && appearance.injuredLimb !== 'leg'} />
          {has('treat.intravenousAccess') && <Drip />}
          {talking && <SpeechBubble speech={speech} />}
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
      <AnimatedLine stroke={INK} strokeWidth={16 + INK_EDGE} strokeLinecap="round" animatedProps={lower} />
      <AnimatedCircle r={11} fill={skin} {...inked} strokeWidth={3.5} animatedProps={hand} />
      <AnimatedLine stroke={skin} strokeWidth={16} strokeLinecap="round" animatedProps={lower} />
      <AnimatedLine x1={sx} y1={sy} stroke={INK} strokeWidth={25 + INK_EDGE} strokeLinecap="round" animatedProps={upper} />
      <AnimatedLine x1={sx} y1={sy} stroke={shirt} strokeWidth={25} strokeLinecap="round" animatedProps={upper} />
      {rash && <AnimatedLine stroke="#D9534A" strokeWidth={5} strokeLinecap="round" strokeDasharray="0.1 9" animatedProps={spots} />}
      {splint && (
        <>
          <AnimatedLine stroke={INK} strokeWidth={26} animatedProps={board} />
          <AnimatedLine stroke={clinic.wood} strokeWidth={20} animatedProps={board} />
          <AnimatedLine stroke="#FFFFFF" strokeWidth={21} strokeDasharray="6 10" animatedProps={straps} />
        </>
      )}
    </>
  );
}

/** Clinic furniture, a kit bag, and a clock that follows the simulated time. */
function Room({ minutes }: { minutes: number }) {
  const angle = useSharedValue(minutes);
  useEffect(() => angle.set(withTiming(minutes, { duration: 600 })), [angle, minutes]);
  const hand = useAnimatedProps(() => {
    const radians = (angle.get() / 60) * 2 * Math.PI;
    return { x2: 74 + Math.sin(radians) * 13, y2: 38 - Math.cos(radians) * 13 };
  });
  return (
    <>
      <Circle cx={74} cy={38} r={22} fill="#FFFFFF" {...inked} />
      <Path d="M74 21v4M74 51v4M57 38h4M87 38h4" {...detail} />
      <AnimatedLine x1={74} y1={38} {...inked} animatedProps={hand} />
      <Circle cx={74} cy={38} r={3} fill={clinic.highlight} />
      {/* Eye chart; its marks are not letters of any language. */}
      <Path d="M108 16h34v56h-34z" fill={clinic.paper} {...inked} strokeWidth={3} />
      <Path d="M119 24h12M119 24v10h12M116 43h6M128 43h6M115 52h4M123 52h4M131 52h4M114 61h3M120 61h3M126 61h3M132 61h3" {...detail} />
      {/* Instrument trolley. */}
      <Path d="M62 120v52M132 120v52M62 150h70" {...inked} />
      <Path d="M54 112h86v10H54z" fill={clinic.metal} {...inked} strokeWidth={3} />
      <Path d="M64 92h18v20H64z" fill="#8ED6F8" {...inked} strokeWidth={3} />
      <Path d="M62 88h22v6H62z" fill={clinic.highlight} {...inked} strokeWidth={3} />
      <Path d="M94 100h34v12H94z" fill="#FFFFFF" {...inked} strokeWidth={3} />
      <Path d="M66 138h50v12H66z" fill={clinic.paper} {...inked} strokeWidth={3} />
      <Circle cx={66} cy={176} r={5} fill={INK} />
      <Circle cx={128} cy={176} r={5} fill={INK} />
      {/* Medicine cabinet. */}
      <Path d="M368 16h74v66h-74z" fill="#FFFFFF" {...inked} />
      <Path d="M378 26h54v46h-54z" fill={clinic.paper} {...inked} strokeWidth={2.5} />
      <Path d="M399 34h12v10h10v12h-10v10h-12V56h-10V44h10z" fill="#3C9D5D" {...inked} strokeWidth={3} />
      {/* Kit bag. */}
      <Path d="M388 134c0-20 38-20 38 0" {...detail} strokeWidth={5} />
      <Path d="M370 142c0-10 6-12 14-12h48c8 0 14 2 14 12v34c0 6-4 8-10 8h-56c-6 0-10-2-10-8z" fill="#66713F" {...inked} />
      <Path d="M370 146h76M396 146v12h16v-12M382 168h52" {...detail} />
    </>
  );
}

function SpeechBubble({ speech }: { speech: SharedValue<number> }) {
  const dots = useAnimatedProps(() => ({ strokeWidth: 5 + speech.get() * 4 }));
  return (
    <>
      <Path d="M146 10h44a10 10 0 0 1 10 10v14a10 10 0 0 1-10 10h-2l14 12-28-12h-28a10 10 0 0 1-10-10V20a10 10 0 0 1 10-10z" fill="#FFFFFF" {...inked} strokeWidth={3} />
      <AnimatedPath d="M153 27h.1M168 27h.1M183 27h.1" stroke={INK} strokeLinecap="round" animatedProps={dots} />
    </>
  );
}

function CoolPacks() {
  const mist = useLoop(false, () => withRepeat(withTiming(1, { duration: 2400 }), -1));
  const rising = useAnimatedProps(() => {
    const y = 104 - mist.get() * 16;
    return { d: `M206 ${y}q4-5 0-10M240 ${y + 16}q4-5 0-10M274 ${y}q4-5 0-10`, opacity: 1 - mist.get() };
  });
  return (
    <>
      {[194, 228, 262].map((x, index) => (
        <Rect key={x} x={x} y={index === 1 ? 122 : 106} width={24} height={18} rx={5} fill="#8ED6F8" {...inked} strokeWidth={3} />
      ))}
      <AnimatedPath stroke="#FFFFFF" strokeWidth={3.5} strokeLinecap="round" fill="none" animatedProps={rising} />
    </>
  );
}

function Drip() {
  const fall = useLoop(false, () => withRepeat(withTiming(1, { duration: 1100, easing: Easing.in(Easing.quad) }), -1));
  const drop = useAnimatedProps(() => ({ cy: 62 + fall.get() * 12, opacity: 1 - fall.get() * 0.5 }));
  return (
    <>
      <Path d="M350 186V12M330 12h26" {...inked} strokeWidth={8} />
      <Path d="M350 186V12M330 12h26" {...inked} stroke={clinic.metal} strokeWidth={3} />
      <Rect x={322} y={18} width={26} height={38} rx={6} fill="#D8F1FB" {...inked} strokeWidth={3} />
      <Path d="M324 36h22v14q0 4-4 4h-14q-4 0-4-4z" fill="#8ED6F8" />
      <Rect x={330} y={56} width={10} height={20} rx={3} fill="#FFFFFF" {...inked} strokeWidth={2.5} />
      <AnimatedCircle cx={335} r={2.5} fill="#3A9BD0" animatedProps={drop} />
      <Path d="M335 76c0 50-14 62-34 72" {...detail} />
    </>
  );
}
