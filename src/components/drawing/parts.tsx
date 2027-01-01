import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { interpolate, useAnimatedProps, useAnimatedStyle, type SharedValue } from 'react-native-reanimated';
import Svg, { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';

import { clinic, detail, INK, INK_EDGE, inked, SHADOW_OPACITY } from './comic';
import { ShirtFront } from '@/components/patient/Clothes';
import { expressions, type Expression } from '@/components/patient/expressions';
import { Face, HairBehind } from '@/components/patient/PatientHead';
import { usePatientMotion } from '@/components/patient/usePatientMotion';
import type { PatientAppearance } from '@/presentation/patientAppearance';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

/** Every examination is drawn in a 200 x 200 box, shown at this size. */
export const SIZE = 236;
const SCALE = SIZE / 200;

export const GLOVE = '#6FC8E8';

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
export function Rings({ progress, count = 6, x = 100, y = 100, color = clinic.highlight }: { progress: Progress; count?: number; x?: number; y?: number; color?: string }) {
  const ring = useAnimatedProps(() => {
    const phase = (progress.get() * count) % 1;
    return { r: 8 + phase * 26, opacity: 0.8 * (1 - phase) };
  });
  return <AnimatedCircle cx={x} cy={y} fill="none" stroke={color} strokeWidth={5} animatedProps={ring} />;
}

/** The examiner's hand, fingertips up at (100, 100). `flip` mirrors it. */
export function GloveHand({ flip = false }: { flip?: boolean }) {
  return (
    <G transform={flip ? 'translate(200 0) scale(-1 1)' : undefined}>
      <Path
        d="M84 172v-34c-8-4-16-14-20-22-3-7 5-12 10-6l10 11V108c0-9 11-9 11 0v14-18c0-9 11-9 11 0v18-14c0-9 11-9 11 0v18-10c0-8 10-8 10 0v28c0 10-4 14-8 18v10z"
        fill={GLOVE}
        {...inked}
      />
      <Rect x={82} y={164} width={38} height={12} rx={4} fill="#FFFFFF" {...inked} strokeWidth={3} />
    </G>
  );
}

/** Two fingertips, for feeling a pulse or a small area. */
export function GloveFingers() {
  return (
    <Path
      d="M88 104c0-8 11-8 11 0v24-26c0-8 11-8 11 0v30c10-2 20 4 20 16v22H92c-8-8-16-20-18-30-1-7 8-9 11-3l3 6z"
      fill={GLOVE}
      {...inked}
    />
  );
}

export function StethoscopeHead() {
  const TUBE = 'M100 86C100 40 150 60 150 -10V-95';
  return (
    <>
      <Path d={TUBE} {...inked} strokeWidth={12} fill="none" />
      <Path d={TUBE} {...inked} stroke={clinic.highlight} strokeWidth={5} fill="none" />
      <Circle cx={100} cy={100} r={17} fill={clinic.metal} {...inked} />
      <Circle cx={100} cy={100} r={9} fill="#FFFFFF" {...inked} strokeWidth={3} />
    </>
  );
}

export function Magnifier() {
  return (
    <>
      <Path d="M120 120l28 28" {...inked} strokeWidth={15} />
      <Path d="M120 120l28 28" {...inked} stroke={clinic.highlight} strokeWidth={8} />
      <Circle cx={100} cy={100} r={27} fill="#D8F1FB" fillOpacity={0.35} {...inked} strokeWidth={10} />
      <Circle cx={100} cy={100} r={27} fill="none" stroke={clinic.metal} strokeWidth={4} />
      <Path d="M84 94q4-11 15-13" {...detail} stroke="#FFFFFF" strokeWidth={5} />
    </>
  );
}

/** Its light falls on (100, 100). */
export function Penlight() {
  return (
    <>
      <Path d="M100 100l30 34 14-14z" fill="#FFE27A" opacity={0.6} />
      <Circle cx={100} cy={100} r={16} fill="#FFE27A" opacity={0.6} />
      <Path d="M132 122l12 12 34 34a8 8 0 0 1-12 12l-34-34-12-12z" fill={clinic.metal} {...inked} />
      <Path d="M144 134l-12 12" {...detail} />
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
      <Rect x={84} y={126} width={32} height={48} fill={appearance.skin} {...inked} />
      {shoulders && <Shoulders appearance={appearance} />}
      <Face appearance={appearance} expression={expression} motion={motion} talking={talking} />
    </>
  );
}

export function Shoulders({ appearance }: { appearance: PatientAppearance }) {
  return (
    <>
      <Path d="M20 260v-36c0-46 26-56 62-62q18 22 36 0c36 6 62 16 62 62v36z" fill={appearance.shirt} {...inked} />
      <G transform="translate(0 164)"><ShirtFront appearance={appearance} /></G>
    </>
  );
}

const TORSO = 'M46 210l-4-150c0-22 18-32 42-38q16 20 32 0c24 6 42 16 42 38l-4 150z';
const ARMS = 'M38 62c-12 8-16 26-18 50l-4 70M162 62c12 8 16 26 18 50l4 70';

function Torso({ appearance }: { appearance: PatientAppearance }) {
  return (
    <>
      <Rect x={84} y={-10} width={32} height={50} fill={appearance.skin} {...inked} />
      <Path d={ARMS} {...inked} strokeWidth={24 + INK_EDGE} fill="none" />
      <Path d={ARMS} {...inked} stroke={appearance.shirt} strokeWidth={24} fill="none" />
      <Path d={TORSO} fill={appearance.shirt} {...inked} />
      <Path d="M132 28c16 6 24 16 24 32l-4 150h-24q10-90 4-182z" fill={INK} opacity={SHADOW_OPACITY} />
    </>
  );
}

export function Chest({ appearance }: { appearance: PatientAppearance }) {
  return (
    <>
      <Torso appearance={appearance} />
      <G transform="translate(0 26)"><ShirtFront appearance={appearance} /></G>
    </>
  );
}

/** The shirt is raised only as far as the examination needs. */
export function Belly({ appearance }: { appearance: PatientAppearance }) {
  return (
    <>
      <Path d="M44-10c2 40 8 70 4 110s-2 80 0 110h104c2-30 4-70 0-110s2-70 4-110z" fill={appearance.skin} {...inked} />
      <Path d="M136 40c-6 50 0 90-4 140h20c2-30 4-50 0-80l2-60z" fill={INK} opacity={SHADOW_OPACITY} />
      <Path d="M38-10h124l-6 54q-56 18-112 0z" fill={appearance.shirt} {...inked} />
      <Path d="M44 34q56 18 112 0" {...detail} />
      <Path d="M44 172q56 12 112 0v40H44z" fill={appearance.trousers} {...inked} />
      <Path d="M44 184q56 12 112 0M92 178v12h16v-12" {...detail} />
      <Path d="M100 108v8" {...detail} strokeWidth={4} />
    </>
  );
}

export function Back({ appearance }: { appearance: PatientAppearance }) {
  return (
    <>
      <Torso appearance={appearance} />
      <Path d="M82 24q18 14 36 0" {...detail} />
      <Path d="M70 62q-12 26 8 46M130 62q12 26-8 46" {...detail} strokeWidth={3.5} />
      <Path d="M100 44v156" {...detail} stroke="#FFFFFF" strokeWidth={7} strokeDasharray="0.1 13" />
    </>
  );
}

/** A forearm lying across the drawing, palm up, hand on the left. */
export function Forearm({ appearance }: { appearance: PatientAppearance }) {
  return (
    <>
      <Path d="M210 92c-46-2-80 4-114 8l-6 40c36 4 76 10 120 8z" fill={appearance.skin} {...inked} />
      <Path d="M210 132c-40 4-76 4-116-4l-2 11c36 4 76 9 118 7z" fill={INK} opacity={SHADOW_OPACITY} />
      <Path d="M62 100c-4-14 6-30 14-32 9-1 11 7 7 13l-3 21z" fill={appearance.skin} {...inked} />
      <Path
        d="M104 100C84 92 66 90 56 93L18 95c-9 0-9 12 0 12l26 0-32 4c-9 1-9 12 0 11l34-1-28 7c-9 2-6 12 2 11l32-5-22 9c-8 3-4 12 4 10 24-2 48-3 68-10z"
        fill={appearance.skin}
        {...inked}
      />
      {/* Joins the palm to the forearm. */}
      <Path d="M92 102h24v35l-24 3z" fill={appearance.skin} />
      <Path d="M84 104q12 14 4 30" {...detail} strokeOpacity={0.6} />
      <Path d="M168 86l42-3v72l-42-2z" fill={appearance.shirt} {...inked} />
      <Path d="M178 86v67" {...detail} />
      {appearance.rash && <Path d="M112 110h.1M126 126h.1M142 112h.1M154 130h.1" {...detail} stroke="#D9534A" strokeWidth={8} />}
    </>
  );
}

export function Curtain() {
  return (
    <>
      <Path d="M14 22h172" {...inked} strokeWidth={8} />
      <Path d="M24 26h152v150q-10 8-19 0t-19 0-19 0-19 0-19 0-19 0-19 0-19 0z" fill="#5FA8B8" {...inked} />
      <Path d="M46 28v144M70 28v146M94 28v144M118 28v146M142 28v144" {...detail} />
      <Ellipse cx={100} cy={192} rx={70} ry={4} fill="#000000" opacity={0.2} />
    </>
  );
}

const styles = StyleSheet.create({
  // Twice the box, so a part is not cut off where it extends beyond the box and then moves into view.
  moving: { position: 'absolute', top: -SIZE / 2, left: -SIZE / 2 },
  // Fixed coordinates: never mirrored by the RTL layout. Parts may leave the box, but are not drawn outside it.
  stage: { width: SIZE, height: SIZE, overflow: 'hidden', borderRadius: 28, backgroundColor: clinic.wall, direction: 'ltr' },
});

/** A bare foot and ankle, seen from the side. */
export function Foot({ appearance }: { appearance: PatientAppearance }) {
  return (
    <>
      <Path d="M20 176h170v30H20z" fill={clinic.bed} {...inked} />
      <Path d="M72 -10v110c0 20-4 30-4 46 0 18 10 26 28 26h72c18 0 20-20 4-26l-40-18c-8-6-8-18-8-30V-10z" fill={appearance.skin} {...inked} />
      <Path d="M62 -10h72v52H62z" fill={appearance.trousers} {...inked} />
      <Path d="M158 158l4 10M170 160l2 8M104 126q8 4 4 12" {...detail} />
    </>
  );
}
