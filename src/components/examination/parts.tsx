import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { interpolate, useAnimatedProps, useAnimatedStyle, type SharedValue } from 'react-native-reanimated';
import Svg, { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';

import { expressions, type Expression } from '@/components/patient/expressions';
import { Face, HairBehind } from '@/components/patient/PatientHead';
import { usePatientMotion } from '@/components/patient/usePatientMotion';
import type { PatientAppearance } from '@/presentation/patientAppearance';
import { colors } from '@/theme';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

/** Every examination is drawn in a 200 x 200 box, shown at this size. */
const SIZE = 236;
const SCALE = SIZE / 200;

const GLOVE = '#8FE3D8';
const GLOVE_EDGE = '#3FA89B';
export const LINE = '#2B1D17';

type Progress = SharedValue<number>;

export function Stage({ children }: { children: ReactNode }) {
  return <View style={styles.stage}>{children}</View>;
}

/** A still part of the drawing. */
export function Drawing({ children }: { children: ReactNode }) {
  return (
    <View style={StyleSheet.absoluteFill}>
      <Svg width={SIZE} height={SIZE} viewBox="0 0 200 200">{children}</Svg>
    </View>
  );
}

interface MovingProps {
  progress: Progress;
  /** Moments between 0 and 1; `x` and `y` give the position at each of them. */
  at: readonly number[];
  x: readonly number[];
  y: readonly number[];
  /** Taps at this rate while moving, e.g. for percussion. */
  taps?: number;
  children: ReactNode;
}

/** A part that moves as a whole. Its drawing is centered on (100, 100). */
export function Moving({ progress, at, x, y, taps = 0, children }: MovingProps) {
  const style = useAnimatedStyle(() => {
    const p = progress.get();
    const tap = taps === 0 ? 0 : Math.abs(Math.sin(p * Math.PI * taps)) * -9;
    return {
      transform: [
        { translateX: (interpolate(p, [...at], [...x]) - 100) * SCALE },
        { translateY: (interpolate(p, [...at], [...y]) - 100 + tap) * SCALE },
      ],
    };
  });
  return (
    <Animated.View style={[styles.moving, style]}>
      <Svg width={2 * SIZE} height={2 * SIZE} viewBox="-100 -100 400 400">{children}</Svg>
    </Animated.View>
  );
}

/** Rings that spread from the point being examined. The rate is fixed, so it says nothing about the patient. */
export function Rings({ progress, count = 6, x = 100, y = 100, color = colors.accent }: { progress: Progress; count?: number; x?: number; y?: number; color?: string }) {
  const ring = useAnimatedProps(() => {
    const phase = (progress.get() * count) % 1;
    return { r: 8 + phase * 26, opacity: 0.8 * (1 - phase) };
  });
  return <AnimatedCircle cx={x} cy={y} fill="none" stroke={color} strokeWidth={3} animatedProps={ring} />;
}

/** The examiner's hand, fingertips up at (100, 100). `flip` mirrors it. */
export function GloveHand({ flip = false }: { flip?: boolean }) {
  return (
    <G transform={flip ? 'translate(200 0) scale(-1 1)' : undefined}>
      <Path
        d="M84 172v-34c-8-4-16-14-20-22-3-7 5-12 10-6l10 11V108c0-9 11-9 11 0v14-18c0-9 11-9 11 0v18-14c0-9 11-9 11 0v18-10c0-8 10-8 10 0v28c0 10-4 14-8 18v10z"
        fill={GLOVE}
        stroke={GLOVE_EDGE}
        strokeWidth={2.5}
        strokeLinejoin="round"
      />
      <Rect x={82} y={164} width={38} height={12} rx={4} fill="#FFFFFF" stroke={GLOVE_EDGE} strokeWidth={2} />
    </G>
  );
}

/** Two fingertips, for feeling a pulse or a small area. */
export function GloveFingers() {
  return (
    <Path
      d="M88 104c0-8 11-8 11 0v24-26c0-8 11-8 11 0v30c10-2 20 4 20 16v22H92c-8-8-16-20-18-30-1-7 8-9 11-3l3 6z"
      fill={GLOVE}
      stroke={GLOVE_EDGE}
      strokeWidth={2.5}
      strokeLinejoin="round"
    />
  );
}

export function StethoscopeHead() {
  return (
    <>
      <Path d="M100 86C100 40 150 60 150 -10V-95" stroke={colors.textMuted} strokeWidth={6} strokeLinecap="round" fill="none" />
      <Circle cx={100} cy={100} r={16} fill={colors.surfaceRaised} stroke={colors.text} strokeWidth={4} />
      <Circle cx={100} cy={100} r={8} fill={colors.accent} />
    </>
  );
}

export function Magnifier() {
  return (
    <>
      <Path d="M118 118l28 28" stroke={colors.textMuted} strokeWidth={9} strokeLinecap="round" />
      <Circle cx={100} cy={100} r={26} fill={colors.oxygenTrace} fillOpacity={0.25} stroke={colors.text} strokeWidth={5} />
      <Path d="M86 92q5-9 14-10" stroke="#FFFFFF" strokeWidth={4} strokeLinecap="round" fill="none" />
    </>
  );
}

/** Its light falls on (100, 100). */
export function Penlight() {
  return (
    <>
      <Path d="M100 100l30 34 14-14z" fill={colors.warning} opacity={0.35} />
      <Circle cx={100} cy={100} r={15} fill={colors.warning} opacity={0.35} />
      <Path d="M132 122l12 12 34 34a8 8 0 0 1-12 12l-34-34-12-12z" fill={colors.border} stroke={colors.text} strokeWidth={2.5} strokeLinejoin="round" />
    </>
  );
}

/** Head and shoulders, always with a calm expression so the drawing adds no finding. */
export function Portrait({ appearance, talking = false, shoulders = true }: { appearance: PatientAppearance; talking?: boolean; shoulders?: boolean }) {
  const expression: Expression = expressions.calm;
  const motion = usePatientMotion(expression, { talking });
  return (
    <>
      <HairBehind appearance={appearance} />
      <Rect x={84} y={126} width={32} height={48} rx={14} fill={appearance.skin} />
      {shoulders && <Path d="M24 220c0-46 24-54 58-58 6 12 30 12 36 0 34 4 58 12 58 58z" fill={appearance.shirt} />}
      <Face appearance={appearance} expression={expression} motion={motion} talking={talking} />
    </>
  );
}

const TORSO = 'M46 200l-4-140c0-22 18-32 42-38 6 10 26 10 32 0 24 6 42 16 42 38l-4 140z';
const ARMS = 'M42 60c-14 8-18 26-20 50l-4 60M158 60c14 8 18 26 20 50l4 60';

export function Chest({ appearance }: { appearance: PatientAppearance }) {
  return (
    <>
      <Rect x={84} y={-10} width={32} height={48} fill={appearance.skin} />
      <Path d={ARMS} stroke={appearance.shirt} strokeWidth={24} strokeLinecap="round" fill="none" />
      <Path d={TORSO} fill={appearance.shirt} />
      <Path d="M84 22c4 14 28 14 32 0M100 34v166" stroke="#000000" strokeOpacity={0.2} strokeWidth={3} fill="none" />
    </>
  );
}

/** The shirt is raised only as far as the examination needs. */
export function Belly({ appearance }: { appearance: PatientAppearance }) {
  return (
    <>
      <Path d="M44 0c2 40 8 60 4 100s-2 70 0 100h104c2-30 4-60 0-100s2-60 4-100z" fill={appearance.skin} />
      <Path d="M40 0h120l-6 46q-54 16-108 0z" fill={appearance.shirt} />
      <Path d="M46 42q54 16 108 0" stroke="#000000" strokeOpacity={0.25} strokeWidth={4} fill="none" />
      <Path d="M46 172q54 12 108 0v28H46z" fill={colors.border} />
      <Path d="M100 108v8" stroke={LINE} strokeOpacity={0.5} strokeWidth={4} strokeLinecap="round" />
    </>
  );
}

export function Back({ appearance }: { appearance: PatientAppearance }) {
  return (
    <>
      <Rect x={84} y={-10} width={32} height={44} fill={appearance.skin} />
      <Path d={ARMS} stroke={appearance.shirt} strokeWidth={24} strokeLinecap="round" fill="none" />
      <Path d={TORSO} fill={appearance.shirt} />
      <Path d="M70 62q-12 26 8 46M130 62q12 26-8 46" stroke="#000000" strokeOpacity={0.22} strokeWidth={4} strokeLinecap="round" fill="none" />
      <Path d="M100 40v156" stroke="#FFFFFF" strokeOpacity={0.45} strokeWidth={6} strokeLinecap="round" strokeDasharray="0.1 13" />
    </>
  );
}

/** A forearm lying across the drawing, palm up, hand on the left. */
export function Forearm({ appearance }: { appearance: PatientAppearance }) {
  return (
    <>
      <Path d="M200 92c-40-2-70 4-104 8l-6 40c36 4 70 10 110 8z" fill={appearance.skin} />
      <Path
        d="M100 98C82 92 66 90 56 94L18 96c-8 0-8 10 0 10l28 1-34 3c-8 1-8 10 0 10l34-1-30 6c-8 1-6 10 1 10l33-4-24 8c-7 2-4 10 3 9 24-2 48-2 66-8z"
        fill={appearance.skin}
        stroke={LINE}
        strokeOpacity={0.25}
        strokeWidth={2}
        strokeLinejoin="round"
      />
      <Path d="M62 98c-4-14 6-28 14-30 7-1 9 6 5 11l-3 17z" fill={appearance.skin} stroke={LINE} strokeOpacity={0.25} strokeWidth={2} />
      <Path d="M168 88l32-2v66l-32-2z" fill={appearance.shirt} />
      {appearance.rash && <Path d="M112 110h.1M126 126h.1M142 112h.1M154 130h.1" stroke={colors.blood} strokeOpacity={0.55} strokeWidth={8} strokeLinecap="round" />}
    </>
  );
}

export function Curtain() {
  return (
    <>
      <Path d="M14 22h172" stroke={colors.textMuted} strokeWidth={6} strokeLinecap="round" />
      <Path d="M24 26h152v150q-10 8-19 0t-19 0-19 0-19 0-19 0-19 0-19 0-19 0z" fill={colors.surfaceRaised} stroke={colors.border} strokeWidth={3} />
      <Path d="M46 28v144M70 28v146M94 28v144M118 28v146M142 28v144" stroke={colors.border} strokeWidth={3} />
      <Ellipse cx={100} cy={192} rx={70} ry={4} fill="#000000" opacity={0.2} />
    </>
  );
}

const styles = StyleSheet.create({
  // Twice the box, so a part is not cut off where it extends beyond the box and then moves into view.
  moving: { position: 'absolute', top: -SIZE / 2, left: -SIZE / 2 },
  // Fixed coordinates: never mirrored by the RTL layout. Parts may leave the box, but are not drawn outside it.
  stage: { width: SIZE, height: SIZE, overflow: 'hidden', borderRadius: 28, backgroundColor: colors.surface, direction: 'ltr' },
});
