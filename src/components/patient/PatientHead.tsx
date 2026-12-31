import Animated, { useAnimatedProps, type SharedValue } from 'react-native-reanimated';
import { Circle, Ellipse, Path } from 'react-native-svg';

import type { PatientAppearance } from '@/presentation/patientAppearance';
import { colors } from '@/theme';

import type { Expression } from './expressions';
import type { PatientMotion } from './usePatientMotion';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);
const AnimatedEllipse = Animated.createAnimatedComponent(Ellipse);
const AnimatedPath = Animated.createAnimatedComponent(Path);

export const INK = '#2B1D17';
/** Zero-length strokes with round ends draw as dots. */
const RASH = 'M70 104h.1M78 114h.1M66 92h.1M130 104h.1M122 115h.1M134 92h.1M92 134h.1M110 133h.1';
const PALE_SKIN = '#EBCDB8';

export const skinOf = (appearance: PatientAppearance, expression: Expression) =>
  expression.pale ? PALE_SKIN : appearance.skin;

/** Hair behind the neck. Like the face, it is drawn in a 200 x 200 box, inside an existing `Svg`. */
export function HairBehind({ appearance: { hairstyle, hair } }: { appearance: PatientAppearance }) {
  if (hairstyle !== 'long') return null;
  return (
    <>
      <Path d="M50 84C48 26 152 26 150 84c0 30 4 56 10 78H40c6-22 10-48 10-78z" fill={hair} />
      <Path d="M54 100c0 24-4 44-8 60M146 100c0 24 4 44 8 60" stroke="#FFFFFF" strokeOpacity={0.12} strokeWidth={3} fill="none" />
    </>
  );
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
  return (
    <>
      <Circle cx={57} cy={94} r={9} fill={skin} />
      <Circle cx={143} cy={94} r={9} fill={skin} />
      <Path d="M55 90q-4 4 0 8M145 90q4 4 0 8" stroke={INK} strokeOpacity={0.3} strokeWidth={2} strokeLinecap="round" fill="none" />
      <Ellipse cx={100} cy={92} rx={43} ry={50} fill={skin} />
      {/* Soft shading gives the face some volume. */}
      <Path d="M62 112c6 20 22 30 38 30s32-10 38-30c-4 14-20 22-38 22s-34-8-38-22z" fill={INK} opacity={0.08} />
      {!expression.pale && (
        <>
          <Ellipse cx={74} cy={108} rx={8} ry={5} fill={colors.blood} opacity={0.16} />
          <Ellipse cx={126} cy={108} rx={8} ry={5} fill={colors.blood} opacity={0.16} />
        </>
      )}
      {appearance.rash && <Path d={RASH} stroke={colors.blood} strokeWidth={7} strokeLinecap="round" opacity={0.55} />}
      {appearance.hairstyle === 'short' ? (
        <>
          <Path d="M55 88C48 34 84 26 104 30c34-4 48 24 41 58-4-14-8-22-16-28-20 8-44 6-58-2-8 8-12 16-16 30z" fill={appearance.hair} />
          <Path d="M72 46c10-8 24-10 36-8M118 40c10 3 16 9 19 17" stroke="#FFFFFF" strokeOpacity={0.16} strokeWidth={3} strokeLinecap="round" fill="none" />
        </>
      ) : (
        <>
          <Path d="M55 92C50 40 80 32 100 34c20-2 50 6 45 58-6-24-18-36-34-42-12 18-36 26-46 26-6 4-8 8-10 16z" fill={appearance.hair} />
          <Path d="M68 60c8-10 22-16 34-16M124 46c8 6 13 14 15 24" stroke="#FFFFFF" strokeOpacity={0.16} strokeWidth={3} strokeLinecap="round" fill="none" />
        </>
      )}
      <Eyebrows lift={expression.browLift} />
      <Eye cx={82} opening={expression.eyeOpening} motion={motion} skin={skin} />
      <Eye cx={118} opening={expression.eyeOpening} motion={motion} skin={skin} />
      <Path d="M100 96q-5 9 1 11" stroke={INK} strokeWidth={2} strokeOpacity={0.45} strokeLinecap="round" fill="none" />
      {talking || expression.openMouth ? (
        <OpenMouth movement={talking ? motion.speech : motion.breath} />
      ) : (
        <Path d={expression.mouth} stroke={INK} strokeWidth={3} strokeLinecap="round" fill="none" />
      )}
      {expression.sweating && <SweatDrop fall={motion.sweat} />}
      {oxygenMask && <OxygenMask breath={motion.breath} />}
    </>
  );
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

function Eye({ cx, opening, motion: { blink, gaze }, skin }: { cx: number; opening: number; motion: PatientMotion; skin: string }) {
  const white = useAnimatedProps(() => ({ ry: 0.8 + 7 * opening * (1 - blink.get()) }));
  const pupil = useAnimatedProps(() => ({
    cx: cx + gaze.get() * 2.6,
    ry: Math.min(4.5, 0.8 + 6 * opening * (1 - blink.get())),
  }));
  const gleam = useAnimatedProps(() => ({ cx: cx + gaze.get() * 2.6 + 1.6, opacity: 1 - blink.get() }));
  return (
    <>
      <AnimatedEllipse cx={cx} cy={90} rx={8} fill="#FFFFFF" stroke={INK} strokeWidth={1.5} animatedProps={white} />
      <AnimatedEllipse cy={90} rx={4.5} fill={INK} animatedProps={pupil} />
      <AnimatedCircle cy={88.5} r={1.3} fill="#FFFFFF" animatedProps={gleam} />
      {/* Eyelid crease. */}
      <Path d={`M${cx - 8} ${84 - 2 * opening}q8 -5 16 0`} stroke={INK} strokeOpacity={0.35} strokeWidth={1.5} fill="none" />
      <Path d={`M${cx - 6} 99q6 3 12 0`} stroke={skin === PALE_SKIN ? '#8A7A9A' : INK} strokeOpacity={0.25} strokeWidth={1.5} fill="none" />
    </>
  );
}

function OpenMouth({ movement }: { movement: SharedValue<number> }) {
  const mouth = useAnimatedProps(() => ({ ry: 3 + movement.get() * 5 }));
  const tongue = useAnimatedProps(() => ({ ry: movement.get() * 2.5 }));
  return (
    <>
      <AnimatedEllipse cx={100} cy={122} rx={9} fill="#7A2E2E" stroke={INK} strokeWidth={2} animatedProps={mouth} />
      <AnimatedEllipse cx={100} cy={125} rx={5} fill="#D9777F" animatedProps={tongue} />
    </>
  );
}

function SweatDrop({ fall }: { fall: SharedValue<number> }) {
  const drop = useAnimatedProps(() => {
    const y = 62 + fall.get() * 44;
    return {
      d: `M137 ${y}c5 7 7 10 7 13a7 7 0 0 1-14 0c0-3 2-6 7-13z`,
      opacity: 0.9 * Math.min(1, fall.get() * 6, (1 - fall.get()) * 4),
    };
  });
  return <AnimatedPath fill={colors.oxygenTrace} animatedProps={drop} />;
}

function OxygenMask({ breath }: { breath: SharedValue<number> }) {
  const mist = useAnimatedProps(() => ({ opacity: 0.45 * (1 - breath.get()) }));
  return (
    <>
      <Path d="M76 112L57 100M124 112l19-12" stroke={colors.accent} strokeWidth={3} />
      <Path d="M100 92c16 0 26 12 26 26 0 12-12 20-26 20s-26-8-26-20c0-14 10-26 26-26z" fill={colors.oxygenTrace} fillOpacity={0.3} stroke={colors.oxygenTrace} strokeWidth={2.5} />
      <AnimatedEllipse cx={100} cy={118} rx={19} ry={14} fill="#FFFFFF" animatedProps={mist} />
      <Path d="M94 138h12v10H94z" fill={colors.oxygenTrace} />
    </>
  );
}
