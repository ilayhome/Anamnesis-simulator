import type { ReactElement } from 'react';
import Animated, { interpolate, useAnimatedProps, type SharedValue } from 'react-native-reanimated';
import { Circle, Ellipse, Line, Path, Rect } from 'react-native-svg';

import type { VitalId } from '@/engine/clinicalActions';
import { colors } from '@/theme';
import { duration } from '@/theme/motion';

import { Canvas } from './Canvas';
import { PulseOximeter } from './PulseOximeter';
import { READY, ScreenReading } from './ScreenReading';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);
const AnimatedEllipse = Animated.createAnimatedComponent(Ellipse);
const AnimatedLine = Animated.createAnimatedComponent(Line);
const AnimatedPath = Animated.createAnimatedComponent(Path);

export interface DeviceProps {
  /** Runs from 0 to 1 during the animation. */
  progress: SharedValue<number>;
  /** What the player has measured so far, for devices with a screen. */
  readings: Partial<Record<VitalId, string>>;
}

/**
 * Apart from readings on a screen, a device always plays the same way, so it
 * never hints at the result.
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
    <Canvas>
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
    </Canvas>
  );
}

function BloodPressureMonitor({ progress, readings }: DeviceProps) {
  // The cuff inflates quickly, then deflates before the result.
  const cuff = useAnimatedProps(() => ({ ry: interpolate(progress.get(), [0, READY * 0.6, READY, 1], [27, 40, 27, 27]) }));
  return (
    <Canvas>
      <Rect x={10} y={122} width={180} height={44} rx={22} fill={colors.skin} />
      <Path d="M60 112C60 80 70 60 92 60" fill="none" {...outline} />
      <AnimatedEllipse cx={60} cy={144} rx={38} fill={colors.border} stroke={colors.accent} strokeWidth={3} animatedProps={cuff} />
      <Rect x={88} y={14} width={104} height={84} rx={14} fill={colors.border} stroke={colors.accent} strokeWidth={3} />
      <Rect x={96} y={24} width={88} height={44} rx={6} fill={colors.monitorScreen} />
      <Circle cx={140} cy={83} r={8} fill={colors.accent} />
      <ScreenReading progress={progress} x={140} y={54} size={22} color={colors.pressureTrace} value={readings['vital.bloodPressure']} />
    </Canvas>
  );
}

function BreathCounter({ progress }: DeviceProps) {
  const hand = useAnimatedProps(() => {
    const angle = progress.get() * 2 * Math.PI;
    return { x2: 100 + 42 * Math.sin(angle), y2: 110 - 42 * Math.cos(angle) };
  });
  const breath = useAnimatedProps(() => ({ r: 64 + 10 * Math.sin(progress.get() * 2 * Math.PI) ** 2 }));
  return (
    <Canvas>
      <AnimatedCircle cx={100} cy={110} fill="none" stroke={colors.breathingTrace} strokeWidth={3} opacity={0.6} animatedProps={breath} />
      <Rect x={90} y={34} width={20} height={20} rx={4} fill={colors.textMuted} />
      <Circle cx={100} cy={110} r={56} fill={colors.surfaceRaised} stroke={colors.breathingTrace} strokeWidth={4} />
      {[0, 90, 180, 270].map((degrees) => (
        <Line key={degrees} x1={100} y1={60} x2={100} y2={68} rotation={degrees} origin="100, 110" {...outline} />
      ))}
      <AnimatedLine x1={100} y1={110} stroke={colors.warning} strokeWidth={4} strokeLinecap="round" animatedProps={hand} />
      <Circle cx={100} cy={110} r={5} fill={colors.warning} />
    </Canvas>
  );
}

function Thermometer({ progress, readings }: DeviceProps) {
  const warmth = useAnimatedProps(() => ({
    r: 12 + 6 * Math.sin(progress.get() * 14) ** 2,
    opacity: interpolate(progress.get(), [0, READY, 1], [0, 0.6, 0.6]),
  }));
  return (
    <Canvas>
      <AnimatedCircle cx={100} cy={176} fill={colors.blood} animatedProps={warmth} />
      <Path d="M92 126h16v44a8 8 0 0 1-16 0z" fill={colors.textMuted} />
      <Path d="M62 34a22 22 0 0 1 22-22h32a22 22 0 0 1 22 22v62c0 18-14 34-26 34H88c-12 0-26-16-26-34z" fill={colors.text} />
      <Rect x={70} y={28} width={60} height={40} rx={6} fill={colors.monitorScreen} />
      <Circle cx={100} cy={94} r={11} fill={colors.accent} />
      <ScreenReading progress={progress} x={100} y={56} size={24} color={colors.warning} value={readings['vital.temperature']} />
    </Canvas>
  );
}

function GlucoseMeter({ progress, readings }: DeviceProps) {
  const drop = useAnimatedProps(() => ({
    cy: interpolate(progress.get(), [0, READY * 0.6, 1], [14, 40, 40]),
    r: interpolate(progress.get(), [0, 0.05, READY * 0.6, READY * 0.8, 1], [2, 9, 9, 0, 0]),
  }));
  return (
    <Canvas>
      <Rect x={92} y={40} width={16} height={34} fill={colors.text} />
      <Rect x={50} y={68} width={100} height={122} rx={20} fill={colors.border} stroke={colors.accent} strokeWidth={3} />
      <Rect x={62} y={82} width={76} height={54} rx={6} fill={colors.monitorScreen} />
      <Circle cx={100} cy={163} r={12} fill={colors.accent} />
      <ScreenReading progress={progress} x={100} y={119} size={30} color={colors.accent} value={readings['vital.bloodGlucose']} />
      <AnimatedCircle cx={100} fill={colors.blood} animatedProps={drop} />
    </Canvas>
  );
}

function SoundRing({ progress, delay }: Pick<DeviceProps, 'progress'> & { delay: number }) {
  const ring = useAnimatedProps(() => {
    const phase = (progress.get() * 2 + delay) % 1;
    return { r: 24 + phase * 40, opacity: 0.8 * (1 - phase) };
  });
  return <AnimatedCircle cx={100} cy={136} fill="none" stroke={colors.accent} strokeWidth={3} animatedProps={ring} />;
}

function Stethoscope({ progress }: DeviceProps) {
  return (
    <Canvas>
      <SoundRing progress={progress} delay={0} />
      <SoundRing progress={progress} delay={0.5} />
      <Path d="M60 14v34c0 26 80 26 80 0V14M100 68v46" fill="none" {...outline} strokeWidth={6} />
      <Circle cx={100} cy={136} r={24} fill={colors.surfaceRaised} stroke={colors.text} strokeWidth={5} />
      <Circle cx={100} cy={136} r={12} fill={colors.accent} />
    </Canvas>
  );
}

export const devices: Record<DeviceId, (props: DeviceProps) => ReactElement> = {
  'vital.heartRate': PulseMeter,
  'vital.bloodPressure': BloodPressureMonitor,
  'vital.oxygenSaturation': PulseOximeter,
  'vital.respiratoryRate': BreathCounter,
  'vital.temperature': Thermometer,
  'vital.bloodGlucose': GlucoseMeter,
  stethoscope: Stethoscope,
};

const QUICK_DEVICES: readonly DeviceId[] = ['vital.heartRate', 'vital.respiratoryRate'];

/** Devices with a screen, and the stethoscope with its sound, take longer. */
export function deviceDuration(device: DeviceId): number {
  return QUICK_DEVICES.includes(device) ? duration.equipment : duration.equipmentWithScreen;
}
