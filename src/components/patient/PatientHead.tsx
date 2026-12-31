import type { ReactElement } from 'react';
import Animated, { useAnimatedProps, type SharedValue } from 'react-native-reanimated';
import { Circle, Ellipse, Path } from 'react-native-svg';

import { detail, INK, inked, SHADOW_OPACITY } from '@/components/drawing/comic';
import type { Hairstyle, PatientAppearance } from '@/presentation/patientAppearance';

import type { Expression } from './expressions';
import type { PatientMotion } from './usePatientMotion';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);
const AnimatedEllipse = Animated.createAnimatedComponent(Ellipse);
const AnimatedPath = Animated.createAnimatedComponent(Path);

/** Zero-length strokes with round ends draw as dots. */
const RASH = 'M68 106h.1M77 115h.1M65 94h.1M132 106h.1M123 116h.1M135 94h.1M88 135h.1M112 135h.1';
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
  return behind === undefined ? null : <Path d={behind} fill={hair} {...inked} />;
}

interface Props {
  appearance: PatientAppearance;
  expression: Expression;
  motion: PatientMotion;
  talking?: boolean;
  oxygenMask?: boolean;
}

export function Face({ appearance, expression, motion, talking = false, oxygenMask = false }: Props) {
  const skin = skinOf(appearance, expression);
  const { front, strands } = hairShapes[appearance.hairstyle];
  return (
    <>
      <Path d="M60 84c-14-6-18 22 0 22M140 84c14-6 18 22 0 22" fill={skin} {...inked} />
      <Path d={FACE} fill={skin} {...inked} />
      {/* One hard shadow down the side of the face. */}
      <Path d="M128 58c10 6 13 12 13 22v22c0 24-18 40-41 40 22-8 32-22 32-42 0-16 0-28-4-42z" fill={INK} opacity={SHADOW_OPACITY} />
      {!expression.pale && <Path d="M65 116l5-7M72 118l5-7M123 118l5-7M130 116l5-7" {...detail} stroke="#D9534A" />}
      {appearance.rash && <Path d={RASH} {...detail} stroke="#D9534A" strokeWidth={7} />}
      {appearance.feature && features[appearance.feature]}
      <Path d={front} fill={appearance.hair} {...inked} />
      <Path d={strands} {...detail} stroke="#FFFFFF" strokeOpacity={0.45} />
      <Eye cx={81} opening={expression.eyeOpening} motion={motion} />
      <Eye cx={119} opening={expression.eyeOpening} motion={motion} />
      <Eyebrows lift={expression.browLift} />
      <Path d="M101 96l-7 13h8" {...detail} strokeWidth={3} />
      {talking || expression.openMouth ? (
        <OpenMouth movement={talking ? motion.speech : motion.breath} />
      ) : (
        <Path d={expression.mouth} {...detail} strokeWidth={4} />
      )}
      {appearance.feature === 'glasses' && (
        <Path d="M64 90a17 17 0 1 0 34 0 17 17 0 1 0-34 0M102 90a17 17 0 1 0 34 0 17 17 0 1 0-34 0M98 88h4M64 88h-6M136 88h6" {...detail} strokeWidth={3} />
      )}
      {/* Comic marks of distress; they only repeat what the face already shows. */}
      {expression.browLift >= 7 && <Path d="M34 58l-14-8M32 76H16M166 58l14-8M168 76h16" {...detail} strokeWidth={4} />}
      {expression.sweating && <SweatDrop fall={motion.sweat} />}
      {oxygenMask && <OxygenMask breath={motion.breath} />}
    </>
  );
}

const features: Record<NonNullable<PatientAppearance['feature']>, ReactElement | null> = {
  glasses: null, // Drawn over the eyes instead.
  stubble: <Path d="M66 120h.1M74 128h.1M84 135h.1M96 138h.1M108 138h.1M118 134h.1M127 127h.1M134 119h.1M90 130h.1M110 130h.1" {...detail} strokeOpacity={0.6} strokeWidth={3} />,
  mustache: <Path d="M100 111c-8-4-20 0-24 8 8-2 16 0 24-3 8 3 16 1 24 3-4-8-16-12-24-8z" fill="#8D929C" {...inked} strokeWidth={3} />,
};

function Eyebrows({ lift }: { lift: number }) {
  return (
    <Path
      d={`M67 ${73 + lift / 3}Q78 ${66 - lift / 3} 92 ${71 - lift}M133 ${73 + lift / 3}Q122 ${66 - lift / 3} 108 ${71 - lift}`}
      {...detail}
      strokeWidth={6}
    />
  );
}

function Eye({ cx, opening, motion: { blink, gaze } }: { cx: number; opening: number; motion: PatientMotion }) {
  const white = useAnimatedProps(() => ({ ry: 0.5 + 11 * opening * (1 - blink.get()) }));
  const pupil = useAnimatedProps(() => ({ cx: cx + gaze.get() * 4, ry: Math.min(5.5, 9 * opening * (1 - blink.get())) }));
  const gleam = useAnimatedProps(() => ({ cx: cx + gaze.get() * 4 + 2, opacity: 1 - blink.get() }));
  return (
    <>
      <AnimatedEllipse cx={cx} cy={90} rx={11} fill="#FFFFFF" {...inked} strokeWidth={3} animatedProps={white} />
      <AnimatedEllipse cy={90} rx={5} fill={INK} animatedProps={pupil} />
      <AnimatedCircle cy={88} r={1.7} fill="#FFFFFF" animatedProps={gleam} />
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

function SweatDrop({ fall }: { fall: SharedValue<number> }) {
  const drop = useAnimatedProps(() => {
    const y = 56 + fall.get() * 44;
    return {
      d: `M150 ${y}c6 8 9 13 9 17a9 9 0 0 1-18 0c0-4 3-9 9-17z`,
      opacity: Math.min(1, fall.get() * 6, (1 - fall.get()) * 4),
    };
  });
  return <AnimatedPath fill="#8ED6F8" {...inked} strokeWidth={3} animatedProps={drop} />;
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
