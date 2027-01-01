import type { ReactElement, ReactNode } from 'react';
import { StyleSheet } from 'react-native';
import Animated, { interpolate, useAnimatedStyle, type SharedValue } from 'react-native-reanimated';
import Svg, { Defs, Ellipse, Path, RadialGradient, Rect, Stop } from 'react-native-svg';

import { detail } from '@/components/drawing/comic';
import { SIZE } from '@/components/drawing/parts';
import type { PatientAppearance } from '@/presentation/patientAppearance';

/** `progress` runs from 0 to 1, and at 1 the whole finding is visible: it may stay on the screen like that. */
export interface FindingProps {
  progress: SharedValue<number>;
  appearance: PatientAppearance;
}
export type FindingScene = (props: FindingProps) => ReactElement;

export const SORE = '#D8352C';
export const BLOOD = '#B3202A';
export const PUS = '#F6EDBE';
export const BRUISE = '#5B3F8C';

interface LayerProps {
  progress: SharedValue<number>;
  /** When it appears, between 0 and 1. */
  show?: readonly [number, number];
  opacity?: readonly [number, number];
  /** Its size at the start, compared with its full size. */
  grow?: number;
  /** The point it grows and turns around, in the 200 x 200 box. */
  origin?: readonly [number, number];
  /** How much it throbs, and how many times. It is at rest at the end. */
  pulse?: number;
  beats?: number;
  /** Distance from its place at each of the moments. */
  move?: { at: readonly number[]; x?: readonly number[]; y?: readonly number[] };
  turn?: { at: readonly number[]; degrees: readonly number[] };
  children: ReactNode;
}

/**
 * Part of a finding. Only the container moves and fades, so Android draws each
 * picture once, however long it is animated.
 */
export function Layer({ progress, show = [0.05, 0.35], opacity = [0, 1], grow = 1, origin = [100, 100], pulse = 0, beats = 3, move, turn, children }: LayerProps) {
  const style = useAnimatedStyle(() => {
    const p = progress.get();
    const throb = 1 + pulse * Math.sin(Math.PI * beats * (1 - p)) ** 2;
    return {
      opacity: interpolate(p, show, opacity, 'clamp'),
      transform: [
        { translateX: move?.x ? (interpolate(p, move.at, move.x, 'clamp') * SIZE) / 200 : 0 },
        { translateY: move?.y ? (interpolate(p, move.at, move.y, 'clamp') * SIZE) / 200 : 0 },
        { rotate: `${turn ? interpolate(p, turn.at, turn.degrees, 'clamp') : 0}deg` },
        { scale: interpolate(p, show, [grow, 1], 'clamp') * throb },
      ],
    };
  });
  return (
    <Animated.View style={[StyleSheet.absoluteFill, { transformOrigin: `${origin[0] / 2}% ${origin[1] / 2}%` }, style]}>
      <Svg width={SIZE} height={SIZE} viewBox="0 0 200 200">{children}</Svg>
    </Animated.View>
  );
}

/** A soft patch of color, strongest in the middle. */
export function Glow({ x, y, rx, ry = rx, color = SORE, strength = 0.85 }: { x: number; y: number; rx: number; ry?: number; color?: string; strength?: number }) {
  const id = `glow-${color.slice(1)}-${Math.round(strength * 100)}`;
  return (
    <>
      <Defs>
        <RadialGradient id={id} cx="0.5" cy="0.5" r="0.5">
          <Stop offset="0" stopColor={color} stopOpacity={strength} />
          <Stop offset="0.55" stopColor={color} stopOpacity={strength * 0.6} />
          <Stop offset="1" stopColor={color} stopOpacity={0} />
        </RadialGradient>
      </Defs>
      <Ellipse cx={x} cy={y} rx={rx} ry={ry} fill={`url(#${id})`} />
    </>
  );
}

/** A place that hurts when it is touched. */
export function Tender({ progress, x, y, size = 24 }: { progress: SharedValue<number>; x: number; y: number; size?: number }) {
  const near = size * 0.75;
  const far = size * 1.15;
  const rays = [-150, -90, -30, 30, 90, 150].map((degrees) => {
    const angle = (degrees * Math.PI) / 180;
    return `M${x + Math.cos(angle) * near} ${y + Math.sin(angle) * near}L${x + Math.cos(angle) * far} ${y + Math.sin(angle) * far}`;
  });
  return (
    <Layer progress={progress} grow={0.4} origin={[x, y]} pulse={0.16} beats={4}>
      <Glow x={x} y={y} rx={size} />
      <Path d={rays.join('')} {...detail} stroke={SORE} strokeWidth={4} />
    </Layer>
  );
}

/** The light is switched on. */
export function LightOn({ progress }: Pick<FindingProps, 'progress'>) {
  return (
    <Layer progress={progress} show={[0.04, 0.16]} opacity={[0.85, 0]}>
      <Rect width={200} height={200} fill="#05080F" />
    </Layer>
  );
}
