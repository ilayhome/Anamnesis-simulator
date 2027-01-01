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
import Svg, { Circle, Defs, Ellipse, G, Line, LinearGradient, Path, Rect, Stop, Text as SvgText } from 'react-native-svg';

import { clinic, detail, INK, INK_EDGE, inked, tone } from '@/components/drawing/comic';
import { shaded, Shading } from '@/components/drawing/Shading';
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
/** Height of the scene for each unit of its width. */
export const SCENE_RATIO = HEIGHT / WIDTH;
/** Places the 200 x 200 head above the shoulders. */
/**
 * Android redraws a whole picture for every moving part, so the face and the
 * arms have pictures no larger than they need. Each is [x, y, width, height].
 */
const HEAD_AREA = [178, -6, 124, 124] as const;
const ARMS_AREA = [126, 0, 236, HEIGHT] as const;
const HEAD_POSITION = 'translate(182 -2) scale(0.58)';
/** The dim wall, also shown beside the scene on wide screens. */
export const WALL = '#3A5A6C';
const CHAIR = '#3B4754';
const DESK = '#A9764A';

interface Props {
  appearance: PatientAppearance;
  condition: Condition;
  talking: boolean;
  /** Treatments that are visible on the patient, such as an oxygen mask. */
  given: readonly TreatmentId[];
  /** The latest pulse the player measured, for the monitor on the wall. */
  heartRate?: string;
  height: number;
}

/** The patient on a chair in the medic's office. Shows posture and given treatments, never a finding, and only a pulse that was already measured. */
export function PatientScene({ appearance, condition, talking, given, heartRate, height }: Props) {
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
  const area = ([x, y, width, height]: typeof HEAD_AREA | typeof ARMS_AREA) => ({
    width: width * scale,
    height: height * scale,
    viewBox: `${x} ${y} ${width} ${height}`,
    style: { position: 'absolute', left: x * scale, top: y * scale } as const,
  });
  const arm = { sway, skin, shirt: appearance.shirt, rash: appearance.rash };
  return (
    <View style={{ width: layer.width, height }}>
      <Svg {...layer}>
        <Room heartRate={heartRate} />
        {/* Back of the office chair, up to the shoulders. */}
        <Shading color={CHAIR} depth={0.5} />
        <Path d="M166 84c2-16 10-22 26-23q48-4 96 0c16 1 24 7 26 23l6 88H160z" fill={shaded(CHAIR)} {...inked} strokeWidth={2.5} />
        <Path d="M176 86c2-10 6-14 16-15q48-4 96 0c10 1 14 5 16 15" {...detail} stroke={tone(CHAIR, 0.5)} strokeOpacity={0.7} />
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
          <Shading color={appearance.shirt} direction="across" depth={0.45} />
          <Path d="M229 66h22v26q-11 12-22 0z" fill={tone(skin, -0.22)} />
          <Path d="M184 204l-4-86c0-20 16-28 48-34q12 14 24 0c32 6 48 14 48 34l-4 86z" fill={shaded(appearance.shirt, 'across')} {...inked} stroke={tone(appearance.shirt, -0.7)} />
          <G transform="translate(180 90) scale(0.6)"><ShirtFront appearance={appearance} /></G>
          {has('treat.cooling') && <CoolPacks />}
        </Svg>
      </Animated.View>

      <Animated.View style={[StyleSheet.absoluteFill, headStyle]}>
        <Svg {...area(HEAD_AREA)}>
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
        <Svg {...area(ARMS_AREA)}>
          {/* Armrests, and the front edge of the seat under the knees. */}
          <Path d="M146 160v34M334 160v34" {...inked} stroke={tone(CHAIR, -0.3)} strokeWidth={9} />
          <Rect x={130} y={150} width={34} height={12} rx={6} fill={CHAIR} {...inked} strokeWidth={2.5} />
          <Rect x={316} y={150} width={34} height={12} rx={6} fill={CHAIR} {...inked} strokeWidth={2.5} />
          <Rect x={160} y={180} width={160} height={20} rx={8} fill={tone(CHAIR, -0.2)} {...inked} strokeWidth={2} />
          <Shading color={appearance.trousers} />
          <Path d="M182 200v-14c0-26 54-26 56 0v14zM242 200v-14c2-26 56-26 56 0v14z" fill={shaded(appearance.trousers)} {...inked} stroke={tone(appearance.trousers, -0.7)} />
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
  /** Light along the upper side of the sleeve. */
  const sheen = useAnimatedProps(() => ({ x2: joints.get()[0] - 4, y2: joints.get()[1] - 5 }));
  const cuff = useAnimatedProps(() => {
    const [ex, ey, hx, hy] = joints.get();
    const length = Math.max(1, Math.hypot(hx - ex, hy - ey));
    return { x1: ex, y1: ey, x2: ex + ((hx - ex) / length) * 9, y2: ey + ((hy - ey) / length) * 9 };
  });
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
      <AnimatedLine stroke={tone(skin, -0.62)} strokeWidth={16 + INK_EDGE} strokeLinecap="round" animatedProps={lower} />
      <AnimatedCircle r={11} fill={skin} stroke={tone(skin, -0.62)} strokeWidth={2.5} animatedProps={hand} />
      <AnimatedLine stroke={tone(skin, -0.12)} strokeWidth={16} strokeLinecap="round" animatedProps={lower} />
      <AnimatedLine stroke={skin} strokeWidth={9} strokeLinecap="round" animatedProps={lower} />
      <AnimatedLine stroke={tone(shirt, -0.7)} strokeWidth={24 + INK_EDGE} animatedProps={cuff} />
      <AnimatedLine stroke={tone(shirt, -0.15)} strokeWidth={24} animatedProps={cuff} />
      <AnimatedLine x1={sx} y1={sy} stroke={tone(shirt, -0.7)} strokeWidth={26 + INK_EDGE} strokeLinecap="round" animatedProps={upper} />
      <AnimatedLine x1={sx} y1={sy} stroke={tone(shirt, -0.08)} strokeWidth={26} strokeLinecap="round" animatedProps={upper} />
      <AnimatedLine x1={sx - 4} y1={sy - 5} stroke={tone(shirt, 0.2)} strokeOpacity={0.5} strokeWidth={8} strokeLinecap="round" animatedProps={sheen} />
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

/** The medic's office. The wave on the screen is always the same, and the number appears only once it was measured. */
function Room({ heartRate }: { heartRate?: string }) {
  return (
    <>
      <Defs>
        <LinearGradient id="wall" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#6C93A6" />
          <Stop offset="1" stopColor={WALL} />
        </LinearGradient>
      </Defs>
      <Rect width={WIDTH} height={HEIGHT} fill="url(#wall)" />
      <Path d="M0 164h480v26H0z" fill="#2B4352" />
      <Path d="M0 164h480" stroke="#1B2E3A" strokeWidth={3} />
      {/* Window with blinds. */}
      <Rect x={14} y={10} width={110} height={82} rx={3} fill="#BFE3F2" {...inked} strokeWidth={2.5} />
      <Path d="M18 24h102M18 36h102M18 48h102M18 60h102" stroke="#EAF4F8" strokeWidth={6} />
      <Path d="M69 12v78" stroke="#8FA9BA" strokeWidth={3} />
      {/* Filing cabinet with a plant. */}
      <Path d="M20 118h92v72H20z" fill="#8FA3AF" {...inked} strokeWidth={2.5} />
      <Path d="M20 152h92M56 130h20M56 164h20" {...detail} strokeWidth={3} />
      <Path d="M88 102c-16-2-18-16-16-22 10 2 16 10 16 22zM90 102c0-16 8-24 18-24 2 12-6 24-18 24zM89 102c-6-12-4-24 2-32 8 8 6 22-2 32z" fill="#4E9A5B" {...inked} strokeWidth={2} />
      <Path d="M78 100h24l-4 18H82z" fill="#C4714B" {...inked} strokeWidth={2} />
      {/* Shelf with folders. A narrow screen cuts off about 30 on each side. */}
      <G transform="translate(-18 0)">
      <Path d="M334 46h132v6H334z" fill={DESK} {...inked} strokeWidth={2} />
      {[['#C0573F', 340, 32], ['#4A8FBF', 352, 36], ['#E0B04A', 364, 30], ['#5B8F5E', 376, 35]].map(([color, x, height]) => (
        <Rect key={x} x={x} y={46 - Number(height)} width={11} height={height} rx={1.5} fill={String(color)} {...inked} strokeWidth={2} />
      ))}
      {/* First aid box. */}
      <Rect x={408} y={16} width={44} height={30} rx={4} fill="#E9F0F4" {...inked} strokeWidth={2} />
      <Path d="M426 21h8v6h6v8h-6v6h-8v-6h-6v-8h6z" fill="#2F9E5B" />
      {/* Desk with a computer. */}
      <Path d="M404 128h18v18h-18z" fill="#77899A" {...inked} strokeWidth={2} />
      <Rect x={366} y={62} width={94} height={68} rx={6} fill="#2C3944" {...inked} strokeWidth={2} />
      <Rect x={372} y={68} width={82} height={54} rx={2} fill="#04141C" />
      <Path d="M376 102h16l4-5 4 5h6l4-20 6 30 4-10h7l4-5 4 5h13" fill="none" stroke="#3BE8A0" strokeWidth={2} strokeLinejoin="round" />
      <SvgText x={449} y={81} fontSize={12} fontWeight="700" textAnchor="end" fill="#3BE8A0">{heartRate ?? '--'}</SvgText>
      </G>
      <Path d="M366 190v-34h114v34z" fill={tone(DESK, -0.25)} {...inked} strokeWidth={2} />
      <Path d="M354 146h130v11H354z" fill={DESK} {...inked} strokeWidth={2.5} />
      <Path d="M362 146l4-5h28l-3 5z" fill="#FFFFFF" {...inked} strokeWidth={1.5} />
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
