import type { ReactElement } from 'react';
import Animated, { interpolate, useAnimatedProps, type SharedValue } from 'react-native-reanimated';
import { Circle, Ellipse, G, Line, Path, Rect } from 'react-native-svg';

import type { ExaminationId } from '@/engine/clinicalActions';
import type { PatientAppearance } from '@/presentation/patientAppearance';
import { colors } from '@/theme';
import { duration } from '@/theme/motion';

import {
  Back,
  Belly,
  Chest,
  Curtain,
  Drawing,
  Forearm,
  GloveFingers,
  GloveHand,
  LINE,
  Magnifier,
  Moving,
  Penlight,
  Portrait,
  Rings,
  Stage,
  StethoscopeHead,
} from './parts';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);
const AnimatedLine = Animated.createAnimatedComponent(Line);
const AnimatedPath = Animated.createAnimatedComponent(Path);

interface SceneProps {
  progress: SharedValue<number>;
  appearance: PatientAppearance;
}
type Scene = (props: SceneProps) => ReactElement;

/** Shows a part only during some of the animation. */
function useShown(progress: SharedValue<number>, from: number, to = 2) {
  return useAnimatedProps(() => {
    const p = progress.get();
    return { opacity: p >= from && p < to ? 1 : 0 };
  });
}

function General({ progress, appearance }: SceneProps) {
  return (
    <Stage>
      <Drawing><Portrait appearance={appearance} /></Drawing>
      <Moving progress={progress} at={[0, 0.3, 0.6, 1]} x={[50, 128, 78, 104]} y={[60, 84, 150, 96]}><Magnifier /></Moving>
    </Stage>
  );
}

function Consciousness({ progress, appearance }: SceneProps) {
  const question = useShown(progress, 0.08);
  const answer = useShown(progress, 0.5);
  return (
    <Stage>
      <Drawing>
        <G transform="translate(30 44) scale(0.8)"><Portrait appearance={appearance} talking /></G>
        <AnimatedPath d="M18 16h54a10 10 0 0 1 10 10v20a10 10 0 0 1-10 10H40L26 68V56h-8A10 10 0 0 1 8 46V26a10 10 0 0 1 10-10z" fill={colors.accent} animatedProps={question} />
        <AnimatedPath d="M38 31c1-8 14-8 13 1 0 5-6 5-6 10M45 49h.1" stroke={colors.onAccent} strokeWidth={5} strokeLinecap="round" fill="none" animatedProps={question} />
        <AnimatedPath d="M128 14h54a10 10 0 0 1 10 10v20a10 10 0 0 1-10 10h-8v12l-14-12h-32a10 10 0 0 1-10-10V24a10 10 0 0 1 10-10z" fill={colors.text} animatedProps={answer} />
        <AnimatedPath d="M138 34h.1M155 34h.1M172 34h.1" stroke={colors.background} strokeWidth={9} strokeLinecap="round" animatedProps={answer} />
      </Drawing>
    </Stage>
  );
}

function Skin({ progress, appearance }: SceneProps) {
  return (
    <Stage>
      <Drawing><Forearm appearance={appearance} /></Drawing>
      <Moving progress={progress} at={[0, 0.7, 1]} x={[164, 62, 110]} y={[112, 108, 120]}><Magnifier /></Moving>
    </Stage>
  );
}

function Throat({ progress, appearance }: SceneProps) {
  return (
    <Stage>
      <Drawing>
        <Path d="M10 0h180v90c0 60-40 100-90 100S10 150 10 90z" fill={appearance.skin} />
        <Path d="M88 14c-6 12-2 18 12 18s18-6 12-18" stroke={LINE} strokeOpacity={0.4} strokeWidth={4} strokeLinecap="round" fill="none" />
        <Ellipse cx={100} cy={102} rx={56} ry={50} fill="#5A1F24" stroke="#C4666B" strokeWidth={8} />
        <Path d="M58 74q42-26 84 0l-6 12q-36-14-72 0z" fill="#FFFFFF" />
        <Path d="M94 82c0 20 12 20 12 0" fill="#D9777F" />
        <Path d="M62 132c4-28 72-28 76 0-18 24-58 24-76 0z" fill="#D9777F" />
        <Path d="M100 116v22" stroke="#A94E58" strokeWidth={3} strokeLinecap="round" />
      </Drawing>
      <Moving progress={progress} at={[0, 0.3, 0.65, 1]} x={[170, 82, 116, 100]} y={[170, 96, 100, 92]}><Penlight /></Moving>
    </Stage>
  );
}

function BellyInspection({ progress, appearance }: SceneProps) {
  return (
    <Stage>
      <Drawing><Belly appearance={appearance} /></Drawing>
      <Moving progress={progress} at={[0, 0.25, 0.5, 0.75, 1]} x={[70, 130, 130, 72, 100]} y={[82, 82, 140, 140, 110]}><Magnifier /></Moving>
    </Stage>
  );
}

/** Private by design: only a closed curtain is shown. */
function Private({ progress }: SceneProps) {
  return (
    <Stage>
      <Moving progress={progress} at={[0, 0.35, 1]} x={[-90, 100, 100]} y={[100, 100, 100]}><Curtain /></Moving>
    </Stage>
  );
}

const QUADRANTS = { at: [0, 0.12, 0.25, 0.37, 0.5, 0.62, 0.75, 0.87, 1], x: [72, 72, 128, 128, 128, 128, 72, 72, 100], y: [84, 84, 84, 84, 136, 136, 136, 136, 110] };

function BellyPalpation({ progress, appearance }: SceneProps) {
  return (
    <Stage>
      <Drawing>
        <Belly appearance={appearance} />
        <Path d="M100 58v112M50 112h100" stroke={LINE} strokeOpacity={0.3} strokeWidth={2} strokeDasharray="6 6" />
      </Drawing>
      <Moving progress={progress} {...QUADRANTS}><Rings progress={progress} count={4} /></Moving>
      <Moving progress={progress} {...QUADRANTS} taps={4}><GloveHand /></Moving>
    </Stage>
  );
}

function FlankPercussion({ progress, appearance }: SceneProps) {
  const path = { at: [0, 0.45, 0.55, 1], x: [66, 66, 134, 134], y: [146, 146, 146, 146] };
  return (
    <Stage>
      <Drawing><Back appearance={appearance} /></Drawing>
      <Moving progress={progress} {...path}><Rings progress={progress} count={6} /></Moving>
      <Moving progress={progress} {...path} taps={6}><GloveHand /></Moving>
    </Stage>
  );
}

function Pulses({ progress, appearance }: SceneProps) {
  return (
    <Stage>
      <Drawing>
        <Forearm appearance={appearance} />
        <Rings progress={progress} count={5} x={112} y={112} color={colors.blood} />
      </Drawing>
      {/* The wrist first, then a fingertip for capillary refill. */}
      <Moving progress={progress} at={[0, 0.15, 0.6, 0.78, 1]} x={[130, 112, 112, 26, 26]} y={[190, 114, 114, 114, 114]}><GloveFingers /></Moving>
    </Stage>
  );
}

function LymphNodes({ progress, appearance }: SceneProps) {
  const y = [70, 92, 116, 104];
  const at = [0, 0.3, 0.7, 1];
  return (
    <Stage>
      <Drawing><G transform="translate(0 -28)"><Portrait appearance={appearance} /></G></Drawing>
      <Moving progress={progress} at={at} x={[62, 66, 78, 74]} y={y} taps={6}><GloveHand /></Moving>
      <Moving progress={progress} at={at} x={[138, 134, 122, 126]} y={y} taps={6}><GloveHand flip /></Moving>
    </Stage>
  );
}

/** The stethoscope rests at each point, then moves to the next. */
function auscultation(Body: typeof Chest, points: readonly (readonly [number, number])[]): Scene {
  const at = points.flatMap((_, index) => [index / points.length, (index + 0.8) / points.length]);
  const along = (axis: 0 | 1) => points.flatMap((point) => [point[axis], point[axis]]);
  const path = { at, x: along(0), y: along(1) };
  return function Auscultation({ progress, appearance }) {
    return (
      <Stage>
        <Drawing><Body appearance={appearance} /></Drawing>
        <Moving progress={progress} {...path}>
          <Rings progress={progress} count={6} />
          <StethoscopeHead />
        </Moving>
      </Stage>
    );
  };
}

function Pupils({ progress, appearance }: SceneProps) {
  const lit = (from: number, to: number) => () => {
    'worklet';
    return { r: interpolate(progress.get(), [from, from + 0.12, to, to + 0.12], [14, 9, 9, 14], 'clamp') };
  };
  const first = useAnimatedProps(lit(0.18, 0.42));
  const second = useAnimatedProps(lit(0.6, 0.84));
  return (
    <Stage>
      <Drawing>
        <Rect width={200} height={200} fill={appearance.skin} />
        <Path d="M18 58q32-18 62-4M182 58q-32-18-62-4" stroke={LINE} strokeWidth={8} strokeLinecap="round" fill="none" />
        <Path d="M96 100q-10 34 6 38" stroke={LINE} strokeOpacity={0.35} strokeWidth={4} strokeLinecap="round" fill="none" />
        {[52, 148].map((cx) => (
          <G key={cx}>
            <Path d={`M${cx - 36} 100q36-36 72 0-36 32-72 0z`} fill="#FFFFFF" stroke={LINE} strokeWidth={3} strokeLinejoin="round" />
            <Circle cx={cx} cy={99} r={19} fill="#7A5A3A" />
          </G>
        ))}
        <AnimatedCircle cx={52} cy={99} fill={LINE} animatedProps={first} />
        <AnimatedCircle cx={148} cy={99} fill={LINE} animatedProps={second} />
        <Path d="M58 93h.1M154 93h.1" stroke="#FFFFFF" strokeWidth={6} strokeLinecap="round" />
      </Drawing>
      <Moving progress={progress} at={[0, 0.18, 0.42, 0.6, 0.84, 1]} x={[-60, 52, 52, 148, 148, 260]} y={[150, 102, 102, 102, 102, 150]}><Penlight /></Moving>
    </Stage>
  );
}

function FaceAndSpeech({ progress, appearance }: SceneProps) {
  const axis = useAnimatedProps(() => ({ y2: interpolate(progress.get(), [0, 0.3, 1], [24, 156, 156]) }));
  const wave = (delay: number) => () => {
    'worklet';
    const phase = (progress.get() * 5 + delay) % 1;
    const x = 146 + phase * 34;
    return { d: `M${x} ${116 - phase * 14}q${8 + phase * 8} ${10 + phase * 14} 0 ${20 + phase * 28}`, opacity: 1 - phase };
  };
  const near = useAnimatedProps(wave(0));
  const far = useAnimatedProps(wave(0.5));
  return (
    <Stage>
      <Drawing>
        <G transform="translate(-14 8)"><Portrait appearance={appearance} talking /></G>
        <AnimatedLine x1={86} x2={86} y1={24} stroke={colors.accent} strokeWidth={3} strokeDasharray="7 6" animatedProps={axis} />
        <AnimatedPath stroke={colors.accent} strokeWidth={5} strokeLinecap="round" fill="none" animatedProps={near} />
        <AnimatedPath stroke={colors.accent} strokeWidth={5} strokeLinecap="round" fill="none" animatedProps={far} />
      </Drawing>
    </Stage>
  );
}

function LimbStrength({ progress, appearance }: SceneProps) {
  const at = [0, 0.25, 0.4, 0.55, 0.7, 0.85, 1];
  return (
    <Stage>
      <Drawing>
        <Path d="M58 210V112M142 210V112" stroke={appearance.shirt} strokeWidth={34} strokeLinecap="round" />
        <Path d="M58 150V104M142 150V104" stroke={appearance.skin} strokeWidth={26} strokeLinecap="round" />
        <Path d="M42 92a16 16 0 0 1 32 0v14H42zM126 92a16 16 0 0 1 32 0v14h-32z" fill={appearance.skin} stroke={LINE} strokeOpacity={0.3} strokeWidth={2.5} />
        <Path d="M50 78v14M58 76v16M66 78v14M134 78v14M142 76v16M150 78v14" stroke={LINE} strokeOpacity={0.3} strokeWidth={2.5} strokeLinecap="round" />
        <Path d="M100 60v56M90 72l10-12 10 12M90 104l10 12 10-12" stroke={colors.accent} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      </Drawing>
      {/* Both sides are pushed in the same way, because this shows the test and not its result. */}
      <Moving progress={progress} at={at} x={at.map(() => 58)} y={[30, 78, 68, 80, 68, 80, 50]}><PushingHand /></Moving>
      <Moving progress={progress} at={at} x={at.map(() => 142)} y={[30, 78, 68, 80, 68, 80, 50]}><PushingHand /></Moving>
    </Stage>
  );
}

const PushingHand = () => <G transform="rotate(180 100 100)"><GloveHand /></G>;

function NeckStiffness({ progress, appearance }: SceneProps) {
  const at = [0, 0.2, 0.5, 0.75, 1];
  const y = [100, 100, 118, 98, 100];
  return (
    <Stage>
      <Drawing><Path d="M24 220c0-46 24-54 58-58h36c34 4 58 12 58 58z" fill={appearance.shirt} /></Drawing>
      <Moving progress={progress} at={at} x={at.map(() => 100)} y={y}><Portrait appearance={appearance} shoulders={false} /></Moving>
      <Moving progress={progress} at={at} x={at.map(() => 44)} y={y.map((value) => value + 2)}><GloveHand /></Moving>
      <Moving progress={progress} at={at} x={at.map(() => 156)} y={y.map((value) => value + 2)}><GloveHand flip /></Moving>
    </Stage>
  );
}

function Spine({ progress, appearance }: SceneProps) {
  const path = { at: [0, 1], x: [100, 100], y: [44, 172] };
  return (
    <Stage>
      <Drawing><Back appearance={appearance} /></Drawing>
      <Moving progress={progress} {...path}><Rings progress={progress} count={8} /></Moving>
      <Moving progress={progress} {...path} taps={8}><GloveFingers /></Moving>
    </Stage>
  );
}

function LimbInjury({ progress, appearance }: SceneProps) {
  return (
    <Stage>
      <Drawing><Forearm appearance={appearance} /></Drawing>
      <Moving progress={progress} at={[0, 0.15, 1]} x={[160, 156, 70]} y={[180, 122, 118]} taps={7}><GloveHand /></Moving>
    </Stage>
  );
}

function JointRange({ progress, appearance }: SceneProps) {
  /** Tip of the forearm: it bends and straightens twice around the elbow. */
  const angle = () => {
    'worklet';
    return -0.15 - 1.5 * Math.sin(progress.get() * 2 * Math.PI) ** 2;
  };
  const forearm = useAnimatedProps(() => ({ x2: 96 + 74 * Math.cos(angle()), y2: 130 + 74 * Math.sin(angle()) }));
  const hand = useAnimatedProps(() => ({ cx: 96 + 78 * Math.cos(angle()), cy: 130 + 78 * Math.sin(angle()) }));
  const glove = useAnimatedProps(() => ({ cx: 96 + 58 * Math.cos(angle()), cy: 130 + 58 * Math.sin(angle()) }));
  return (
    <Stage>
      <Drawing>
        <Path d="M184 116A88 88 0 0 0 84 42" stroke={colors.accent} strokeWidth={3} strokeDasharray="7 7" fill="none" />
        <Path d="M94 34L82 42l12 9M176 106l8 11 9-10" stroke={colors.accent} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" fill="none" />
        <AnimatedLine x1={96} y1={130} stroke={appearance.skin} strokeWidth={26} strokeLinecap="round" animatedProps={forearm} />
        <AnimatedCircle r={18} fill={appearance.skin} stroke={LINE} strokeOpacity={0.2} strokeWidth={2} animatedProps={hand} />
        <Line x1={20} y1={100} x2={96} y2={130} stroke={appearance.shirt} strokeWidth={36} strokeLinecap="round" />
        <AnimatedCircle r={19} fill="#8FE3D8" stroke="#3FA89B" strokeWidth={3} animatedProps={glove} />
        <Circle cx={96} cy={130} r={7} fill={colors.accent} />
      </Drawing>
    </Stage>
  );
}

const Heart = auscultation(Chest, [[122, 62], [122, 100], [138, 124]]);
const Lungs = auscultation(Chest, [[70, 66], [130, 66], [70, 116], [130, 116]]);
const Bowel = auscultation(Belly, [[72, 92], [128, 136]]);

/**
 * Shows how each examination is done. It plays the same way in every case, so
 * it never hints at the finding, which appears only afterwards.
 */
export const examinationScenes: Record<ExaminationId, Scene> = {
  'exam.general': General,
  'exam.consciousness': Consciousness,
  'exam.skin': Skin,
  'exam.throat': Throat,
  'exam.abdomenInspection': BellyInspection,
  'exam.testicular': Private,
  'exam.abdomenPalpation': BellyPalpation,
  'exam.flankPercussion': FlankPercussion,
  'exam.peripheralPulses': Pulses,
  'exam.neckLymphNodes': LymphNodes,
  'exam.heartAuscultation': Heart,
  'exam.lungAuscultation': Lungs,
  'exam.abdomenAuscultation': Bowel,
  'exam.pupils': Pupils,
  'exam.faceAndSpeech': FaceAndSpeech,
  'exam.limbStrength': LimbStrength,
  'exam.neckStiffness': NeckStiffness,
  'exam.spine': Spine,
  'exam.limbInjury': LimbInjury,
  'exam.jointRange': JointRange,
};

/** Listening takes as long as its sound. */
export const examinationTime = (hasSound: boolean) => (hasSound ? duration.equipmentWithScreen : duration.examination);
