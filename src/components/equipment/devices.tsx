import type { ReactElement } from 'react';
import Animated, { interpolate, useAnimatedProps, type SharedValue } from 'react-native-reanimated';
import { Circle, Ellipse, Line, Path, Rect } from 'react-native-svg';

import type { VitalId } from '@/engine/clinicalActions';
import { colors } from '@/theme';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);
const AnimatedEllipse = Animated.createAnimatedComponent(Ellipse);
const AnimatedLine = Animated.createAnimatedComponent(Line);
const AnimatedPath = Animated.createAnimatedComponent(Path);
const AnimatedRect = Animated.createAnimatedComponent(Rect);

export interface DeviceProps {
  /** Runs from 0 to 1 during the animation. */
  progress: SharedValue<number>;
}

/**
 * Every device is drawn in a 200 x 200 box and always plays the same way, so
 * it never hints at the result.
 */
export type DeviceId = VitalId | 'stethoscope';

const outline = { stroke: colors.textMuted, strokeWidth: 3, strokeLinecap: 'round', strokeLinejoin: 'round' } as const;

function PulseMeter({ progress }: DeviceProps) {
  const TRACE_LENGTH = 260;
  const trace = useAnimatedProps(() => ({ strokeDashoffset: TRACE_LENGTH * (1 - progress.get()) }));
  const ring = useAnimatedProps(() => {
    const beat = (progress.get() * 3) % 1;
    return { r: 62 + beat * 26, opacity: 0.6 * (1 - beat) };
  });
  return (
    <>
      <AnimatedCircle cx={100} cy={100} stroke={colors.blood} strokeWidth={4} fill="none" animatedProps={ring} />
      <Path d="M100 150C40 108 52 58 82 60c10 1 16 8 18 16 2-8 8-15 18-16 30-2 42 48-18 90z" fill={colors.blood} />
      <AnimatedPath
        d="M20 104H72l9-20 14 42 13-56 12 44 7-10H180"
        fill="none"
        stroke={colors.text}
        strokeWidth={4}
        strokeLinejoin="round"
        strokeDasharray={TRACE_LENGTH}
        animatedProps={trace}
      />
    </>
  );
}

function BloodPressureCuff({ progress }: DeviceProps) {
  // The cuff inflates quickly, then deflates slowly.
  const cuff = useAnimatedProps(() => ({ ry: interpolate(progress.get(), [0, 0.45, 1], [27, 40, 27]) }));
  const needle = useAnimatedProps(() => {
    const angle = interpolate(progress.get(), [0, 0.45, 1], [-2.2, 1.6, -2.2]);
    return { x2: 150 + 19 * Math.sin(angle), y2: 50 - 19 * Math.cos(angle) };
  });
  return (
    <>
      <Rect x={10} y={108} width={180} height={44} rx={22} fill={colors.skin} />
      <Path d="M92 98C92 60 104 50 122 50" fill="none" {...outline} />
      <AnimatedEllipse cx={84} cy={130} rx={42} fill={colors.border} stroke={colors.accent} strokeWidth={3} animatedProps={cuff} />
      <Circle cx={150} cy={50} r={28} fill={colors.surfaceRaised} stroke={colors.accent} strokeWidth={3} />
      <AnimatedLine x1={150} y1={50} stroke={colors.warning} strokeWidth={3} strokeLinecap="round" animatedProps={needle} />
    </>
  );
}

function PulseOximeter({ progress }: DeviceProps) {
  // The clip closes on the finger, then its light pulses.
  const top = useAnimatedProps(() => ({ y: interpolate(progress.get(), [0, 0.3, 1], [40, 62, 62]) }));
  const light = useAnimatedProps(() => ({
    opacity: progress.get() < 0.3 ? 0 : 0.5 + 0.5 * Math.sin((progress.get() - 0.3) * 26),
  }));
  return (
    <>
      <Rect x={10} y={84} width={130} height={36} rx={18} fill={colors.skin} />
      <Rect x={70} y={116} width={110} height={26} rx={10} fill={colors.border} stroke={colors.oxygenTrace} strokeWidth={3} />
      <AnimatedRect x={70} width={110} height={26} rx={10} fill={colors.border} stroke={colors.oxygenTrace} strokeWidth={3} animatedProps={top} />
      <AnimatedCircle cx={114} cy={102} r={13} fill={colors.blood} animatedProps={light} />
    </>
  );
}

function BreathCounter({ progress }: DeviceProps) {
  const hand = useAnimatedProps(() => {
    const angle = progress.get() * 2 * Math.PI;
    return { x2: 100 + 42 * Math.sin(angle), y2: 110 - 42 * Math.cos(angle) };
  });
  const breath = useAnimatedProps(() => ({ r: 64 + 10 * Math.sin(progress.get() * 2 * Math.PI) ** 2 }));
  return (
    <>
      <AnimatedCircle cx={100} cy={110} fill="none" stroke={colors.breathingTrace} strokeWidth={3} opacity={0.6} animatedProps={breath} />
      <Rect x={90} y={34} width={20} height={20} rx={4} fill={colors.textMuted} />
      <Circle cx={100} cy={110} r={56} fill={colors.surfaceRaised} stroke={colors.breathingTrace} strokeWidth={4} />
      {[0, 90, 180, 270].map((degrees) => (
        <Line key={degrees} x1={100} y1={60} x2={100} y2={68} rotation={degrees} origin="100, 110" {...outline} />
      ))}
      <AnimatedLine x1={100} y1={110} stroke={colors.warning} strokeWidth={4} strokeLinecap="round" animatedProps={hand} />
      <Circle cx={100} cy={110} r={5} fill={colors.warning} />
    </>
  );
}

function Thermometer({ progress }: DeviceProps) {
  const mercury = useAnimatedProps(() => {
    const height = interpolate(progress.get(), [0, 0.85, 1], [6, 74, 74]);
    return { y: 138 - height, height };
  });
  return (
    <>
      <Rect x={84} y={20} width={32} height={130} rx={16} fill={colors.surfaceRaised} stroke={colors.textMuted} strokeWidth={3} />
      <AnimatedRect x={94} width={12} rx={6} fill={colors.blood} animatedProps={mercury} />
      <Circle cx={100} cy={152} r={26} fill={colors.blood} stroke={colors.textMuted} strokeWidth={3} />
      {[50, 70, 90, 110].map((y) => (
        <Line key={y} x1={124} x2={136} y1={y} y2={y} {...outline} />
      ))}
    </>
  );
}

function GlucoseMeter({ progress }: DeviceProps) {
  const drop = useAnimatedProps(() => ({
    cy: interpolate(progress.get(), [0, 0.4, 1], [20, 58, 58]),
    r: interpolate(progress.get(), [0, 0.1, 0.4, 0.5, 1], [2, 9, 9, 0, 0]),
  }));
  const loading = useAnimatedProps(() => ({ width: interpolate(progress.get(), [0, 0.5, 1], [0, 0, 56]) }));
  return (
    <>
      <Rect x={92} y={58} width={16} height={34} fill={colors.text} />
      <Rect x={56} y={86} width={88} height={102} rx={18} fill={colors.border} stroke={colors.accent} strokeWidth={3} />
      <Rect x={68} y={100} width={64} height={40} rx={6} fill={colors.monitorScreen} />
      <AnimatedRect x={72} y={116} height={8} rx={4} fill={colors.accent} animatedProps={loading} />
      <Circle cx={100} cy={164} r={10} fill={colors.accent} />
      <AnimatedCircle cx={100} fill={colors.blood} animatedProps={drop} />
    </>
  );
}

function SoundRing({ progress, delay }: DeviceProps & { delay: number }) {
  const ring = useAnimatedProps(() => {
    const phase = (progress.get() * 2 + delay) % 1;
    return { r: 24 + phase * 40, opacity: 0.8 * (1 - phase) };
  });
  return <AnimatedCircle cx={100} cy={136} fill="none" stroke={colors.accent} strokeWidth={3} animatedProps={ring} />;
}

function Stethoscope({ progress }: DeviceProps) {
  return (
    <>
      <SoundRing progress={progress} delay={0} />
      <SoundRing progress={progress} delay={0.5} />
      <Path d="M60 14v34c0 26 80 26 80 0V14M100 68v46" fill="none" {...outline} strokeWidth={6} />
      <Circle cx={100} cy={136} r={24} fill={colors.surfaceRaised} stroke={colors.text} strokeWidth={5} />
      <Circle cx={100} cy={136} r={12} fill={colors.accent} />
    </>
  );
}

export const devices: Record<DeviceId, (props: DeviceProps) => ReactElement> = {
  'vital.heartRate': PulseMeter,
  'vital.bloodPressure': BloodPressureCuff,
  'vital.oxygenSaturation': PulseOximeter,
  'vital.respiratoryRate': BreathCounter,
  'vital.temperature': Thermometer,
  'vital.bloodGlucose': GlucoseMeter,
  stethoscope: Stethoscope,
};
