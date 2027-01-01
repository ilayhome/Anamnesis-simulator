import type { ReactElement } from 'react';
import Animated, { useAnimatedProps, type SharedValue } from 'react-native-reanimated';
import { Circle, Defs, Ellipse, Path, RadialGradient, Stop } from 'react-native-svg';

import { detail, INK, inked, tone } from '@/components/drawing/comic';
import { shaded, Shading } from '@/components/drawing/Shading';
import type { Hairstyle, PatientAppearance } from '@/presentation/patientAppearance';

import type { Expression } from './expressions';
import type { PatientMotion } from './usePatientMotion';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);
const AnimatedEllipse = Animated.createAnimatedComponent(Ellipse);
const AnimatedPath = Animated.createAnimatedComponent(Path);

/** Zero-length strokes with round ends draw as dots. */
const RASH = 'M68 106h.1M77 115h.1M65 94h.1M132 106h.1M123 116h.1M135 94h.1M88 135h.1M112 135h.1';
const RED_EYE = '#F0938A';
const PALE_SKIN = '#EBD3C2';
const FACE = 'M57 80C57 46 143 46 143 80v22c0 26-20 42-43 42S57 128 57 102z';

export const skinOf = (appearance: PatientAppearance, expression: Expression) =>
  expression.pale ? PALE_SKIN : appearance.skin;

interface HairShape {
  /** Over the forehead. */
  front: string;
  /** Strands and shine. */
  strands: string;
  /** Behind the head and neck. */
  behind?: string;
}

const hairShapes: Record<Hairstyle, HairShape> = {
  short: {
    front: 'M55 88C44 62 50 42 66 38l-2-10 14 5 6-12 12 9 14-10 4 11 16-3-2 11c18 8 24 26 17 49l-6-22c-12-2-20-8-24-16-12 14-36 18-50 14z',
    strands: 'M80 42l8 8M100 36l6 10M122 42l4 8',
  },
  buzz: {
    front: 'M56 88C48 44 76 32 100 32s52 12 44 56l-7-24C122 54 78 54 63 64z',
    strands: 'M78 44l2 5M92 40l1 5M108 40l-1 5M122 44l-2 5',
  },
  curly: {
    front: 'M57 88c-14-4-14-20-4-24-6-14 8-26 19-20 4-14 24-18 32-8 10-10 28-4 28 8 14-2 22 14 13 24 8 6 6 18-3 20l-5-20c-6 4-12 2-16-4-6 6-14 6-20 0-6 6-14 6-20 0-4 6-12 8-18 4z',
    strands: 'M74 50c4-5 10-4 11 1M100 44c4-5 11-3 11 2M122 52c4-3 9-1 9 4',
  },
  bun: {
    front: 'M55 92C46 48 72 34 100 34s54 14 45 58l-8-22c-16-2-30-10-37-24-7 14-21 22-37 24z',
    strands: 'M84 42q-10 8-16 18M116 42q10 8 16 18',
    behind: 'M100 2c14 0 22 9 22 20s-8 18-22 18-22-7-22-18S86 2 100 2z',
  },
  ponytail: {
    front: 'M55 92C46 46 74 32 102 34c30 0 50 16 43 58l-9-24c-18-2-34-10-46-22-2 14-14 24-27 26z',
    strands: 'M96 40q14 14 34 20M80 42q-10 8-15 18',
    behind: 'M132 44c32-8 46 22 40 58-2 18-10 30-20 38 2-14 0-22-4-28 4-20 0-36-16-46z',
  },
  long: {
    front: 'M55 94C46 46 72 32 100 34s54 14 45 60l-8-22c-18-4-34-12-42-24-6 14-18 22-32 24z',
    strands: 'M90 42q-14 8-20 20M112 42q12 8 18 18',
    behind: 'M52 84C48 24 152 24 148 84c0 30 6 46 12 66-34 12-86 12-120 0 6-20 12-36 12-66z',
  },
};

/** Hair behind the neck. Like the face, it is drawn in a 200 x 200 box, inside an existing `Svg`. */
export function HairBehind({ appearance: { hairstyle, hair } }: { appearance: PatientAppearance }) {
  const { behind } = hairShapes[hairstyle];
  if (behind === undefined) return null;
  return (
    <>
      <Shading color={hair} />
      <Path d={behind} fill={shaded(hair)} {...inked} stroke={tone(hair, -0.6)} />
    </>
  );
}

interface Props {
  appearance: PatientAppearance;
  expression: Expression;
  /** Without it the face is still, and costs nothing while a list scrolls. */
  motion?: PatientMotion;
  talking?: boolean;
  oxygenMask?: boolean;
}

export function Face({ appearance, expression, motion, talking = false, oxygenMask = false }: Props) {
  const skin = skinOf(appearance, expression);
  const { hair } = appearance;
  const { front, strands } = hairShapes[appearance.hairstyle];
  const redEye = appearance.faceSign === 'redRightEye' ? 81 : appearance.faceSign === 'redLeftEye' ? 119 : undefined;
  const skinLine = { ...inked, stroke: tone(skin, -0.62) };
  return (
    <>
      <Shading color={skin} direction="across" depth={0.24} />
      <Shading color={hair} />
      <Defs>
        <RadialGradient id="blush" cx="0.5" cy="0.5" r="0.5">
          <Stop offset="0" stopColor="#D8432F" stopOpacity={0.42} />
          <Stop offset="1" stopColor="#D8432F" stopOpacity={0} />
        </RadialGradient>
      </Defs>
      <Path d="M60 84c-14-6-18 22 0 22M140 84c14-6 18 22 0 22" fill={tone(skin, -0.08)} {...skinLine} />
      <Path d="M57 90c-6 0-6 8-1 10M143 90c6 0 6 8 1 10" {...detail} stroke={tone(skin, -0.4)} />
      <Path d={FACE} fill={shaded(skin, 'across')} {...skinLine} />
      {/* Shade under the hair, along the jaw and beside the nose. */}
      <Path d="M58 84C62 56 138 56 142 84c-10-12-24-16-42-16s-32 4-42 16z" fill={tone(skin, -0.5)} opacity={0.22} />
      <Path d="M142 96v6c0 26-20 41-42 41-14 0-28-7-36-19 20 14 58 14 78-28z" fill={tone(skin, -0.5)} opacity={0.2} />
      <Path d="M103 92c4 6 8 12 6 17-3 3-8 3-11 1 4-5 5-11 5-18z" fill={tone(skin, -0.5)} opacity={0.22} />
      {!expression.pale && (
        <>
          <Ellipse cx={71} cy={112} rx={13} ry={9} fill="url(#blush)" />
          <Ellipse cx={129} cy={112} rx={13} ry={9} fill="url(#blush)" />
        </>
      )}
      {appearance.rash === 'all' && <Path d={RASH} {...detail} stroke="#D9534A" strokeWidth={7} />}
      {redEye !== undefined && <Ellipse cx={redEye} cy={91} rx={17} ry={14} fill="#D8352C" opacity={0.35} />}
      {appearance.feature && features[appearance.feature]}
      <Path d={front} fill={shaded(hair)} {...inked} stroke={tone(hair, -0.6)} />
      <Path d={strands} {...detail} stroke={tone(hair, 0.4)} strokeOpacity={0.7} />
      {[81, 119].map((cx) =>
        motion ? (
          <Eye key={cx} cx={cx} red={cx === redEye} opening={expression.eyeOpening} motion={motion} />
        ) : (
          <StillEye key={cx} cx={cx} red={cx === redEye} opening={expression.eyeOpening} />
        ),
      )}
      <Eyebrows lift={expression.browLift} color={tone(hair, -0.35)} />
      <Path d="M92 108q3 4 8 3t8-3" {...detail} stroke={tone(skin, -0.55)} />
      {talking || expression.openMouth ? (
        motion ? <OpenMouth movement={talking ? motion.speech : motion.breath} /> : <Ellipse cx={100} cy={123} rx={12} ry={5} fill="#7A1F2B" {...inked} strokeWidth={3} />
      ) : (
        <>
          <Path d={expression.mouth} {...detail} stroke={tone(skin, -0.6)} strokeWidth={3} />
          <Path d="M92 134q8 3 16 0" {...detail} stroke={tone(skin, -0.4)} strokeOpacity={0.6} />
        </>
      )}
      {appearance.faceSign === 'blisters' && (
        <>
          <Ellipse cx={111} cy={126} rx={9} ry={6} fill="#D8352C" opacity={0.4} />
          <Path d="M107 125h.1M112 123h.1M115 127h.1M110 129h.1" {...detail} stroke="#8E3A34" strokeWidth={6} />
          <Path d="M107 125h.1M112 123h.1M115 127h.1M110 129h.1" {...detail} stroke="#FFF3E6" strokeWidth={4} />
        </>
      )}
      {appearance.faceSign === 'bloodyLip' && <Path d="M95 123h10M106 124q3 5 2 11" {...detail} stroke="#B3202A" strokeWidth={4} />}
      {appearance.feature === 'glasses' && (
        <Path d="M64 90a17 17 0 1 0 34 0 17 17 0 1 0-34 0M102 90a17 17 0 1 0 34 0 17 17 0 1 0-34 0M98 88h4M64 88h-6M136 88h6" {...detail} strokeWidth={3} />
      )}
      {expression.sweating && (motion ? <SweatDrop fall={motion.sweat} /> : <Path d={sweatDrop(74)} {...sweat} />)}
      {oxygenMask && motion && <OxygenMask breath={motion.breath} />}
    </>
  );
}

const features: Record<NonNullable<PatientAppearance['feature']>, ReactElement | null> = {
  glasses: null, // Drawn over the eyes instead.
  stubble: <Path d="M66 120h.1M74 128h.1M84 135h.1M96 138h.1M108 138h.1M118 134h.1M127 127h.1M134 119h.1M90 130h.1M110 130h.1" {...detail} strokeOpacity={0.6} strokeWidth={3} />,
  mustache: <Path d="M100 111c-8-4-20 0-24 8 8-2 16 0 24-3 8 3 16 1 24 3-4-8-16-12-24-8z" fill="#8D929C" {...inked} strokeWidth={3} />,
};

function Eyebrows({ lift, color }: { lift: number; color: string }) {
  return (
    <Path
      d={`M67 ${73 + lift / 3}Q78 ${66 - lift / 3} 92 ${71 - lift}M133 ${73 + lift / 3}Q122 ${66 - lift / 3} 108 ${71 - lift}`}
      {...detail}
      stroke={color}
      strokeWidth={5}
    />
  );
}

function Eye({ cx, red, opening, motion: { blink, gaze } }: { cx: number; red: boolean; opening: number; motion: PatientMotion }) {
  const white = useAnimatedProps(() => ({ ry: 0.4 + 7.6 * opening * (1 - blink.get()) }));
  const iris = useAnimatedProps(() => ({ cx: cx + gaze.get() * 3, ry: Math.min(5.4, 7.6 * opening * (1 - blink.get())) }));
  const pupil = useAnimatedProps(() => ({ cx: cx + gaze.get() * 3, ry: Math.min(2.6, 7 * opening * (1 - blink.get())) }));
  const gleam = useAnimatedProps(() => ({ cx: cx + gaze.get() * 3 + 1.8, opacity: 1 - blink.get() }));
  const lid = useAnimatedProps(() => ({ d: `M${cx - 11} 91Q${cx} ${90 - 14.5 * opening * (1 - blink.get())} ${cx + 11} 91` }));
  return (
    <>
      <AnimatedEllipse cx={cx} cy={90} rx={9.5} fill={red ? RED_EYE : '#F6F8FA'} stroke={INK} strokeOpacity={0.55} strokeWidth={1.2} animatedProps={white} />
      <AnimatedEllipse cy={90} rx={5.2} fill="#5B3A22" animatedProps={iris} />
      <AnimatedEllipse cy={90} rx={2.6} fill="#0E0B10" animatedProps={pupil} />
      <AnimatedCircle cy={87.8} r={1.5} fill="#FFFFFF" animatedProps={gleam} />
      <AnimatedPath {...detail} strokeWidth={3} animatedProps={lid} />
    </>
  );
}

/** Open eyes that look ahead. */
function StillEye({ cx, red, opening }: { cx: number; red: boolean; opening: number }) {
  return (
    <>
      <Ellipse cx={cx} cy={90} rx={9.5} ry={0.4 + 7.6 * opening} fill={red ? RED_EYE : '#F6F8FA'} stroke={INK} strokeOpacity={0.55} strokeWidth={1.2} />
      <Ellipse cx={cx} cy={90} rx={5.2} ry={Math.min(5.4, 7.6 * opening)} fill="#5B3A22" />
      <Ellipse cx={cx} cy={90} rx={2.6} ry={Math.min(2.6, 7 * opening)} fill="#0E0B10" />
      <Circle cx={cx + 1.8} cy={87.8} r={1.5} fill="#FFFFFF" />
      <Path d={`M${cx - 11} 91Q${cx} ${90 - 14.5 * opening} ${cx + 11} 91`} {...detail} strokeWidth={3} />
    </>
  );
}

function OpenMouth({ movement }: { movement: SharedValue<number> }) {
  const mouth = useAnimatedProps(() => ({ ry: 3 + movement.get() * 7 }));
  const tongue = useAnimatedProps(() => ({ ry: movement.get() * 3.5 }));
  return (
    <>
      <AnimatedEllipse cx={100} cy={123} rx={12} fill="#7A1F2B" {...inked} strokeWidth={3} animatedProps={mouth} />
      <AnimatedEllipse cx={100} cy={126} rx={7} fill="#F07C82" animatedProps={tongue} />
    </>
  );
}

const sweat = { fill: '#9FE0FF', fillOpacity: 0.85, stroke: '#3E8DB8', strokeWidth: 1.5 } as const;
const sweatDrop = (y: number) => {
  'worklet';
  return `M137 ${y}c3 5 5 8 5 11a5 5 0 0 1-10 0c0-3 2-6 5-11z`;
};

function SweatDrop({ fall }: { fall: SharedValue<number> }) {
  const drop = useAnimatedProps(() => ({
    d: sweatDrop(56 + fall.get() * 44),
    opacity: Math.min(1, fall.get() * 6, (1 - fall.get()) * 4),
  }));
  return <AnimatedPath {...sweat} animatedProps={drop} />;
}

export function OxygenMask({ breath }: { breath: SharedValue<number> }) {
  const mist = useAnimatedProps(() => ({ opacity: 0.7 * (1 - breath.get()) }));
  return (
    <>
      <Path d="M74 114L57 102M126 114l17-12" {...detail} strokeWidth={4} />
      <Path d="M100 98c16 0 28 11 28 25 0 12-12 19-28 19s-28-7-28-19c0-14 12-25 28-25z" fill="#D8F1FB" fillOpacity={0.6} {...inked} />
      <AnimatedEllipse cx={100} cy={122} rx={18} ry={12} fill="#FFFFFF" animatedProps={mist} />
      <Path d="M92 141h16v12H92z" fill="#8ED6F8" {...inked} strokeWidth={3} />
    </>
  );
}
