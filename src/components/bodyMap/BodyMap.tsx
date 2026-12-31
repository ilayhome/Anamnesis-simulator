import { useEffect } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { cancelAnimation, useAnimatedStyle, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';
import Svg, { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';

import { clinic, detail, INK, INK_EDGE, inked } from '@/components/drawing/comic';
import { ShirtFront } from '@/components/patient/Clothes';
import { he } from '@/i18n/he';
import type { PatientAppearance } from '@/presentation/patientAppearance';
import { radius } from '@/theme';

import { areas, type BodySide, type RegionId } from './regions';

const SCALE = 0.86;

interface Props {
  appearance: PatientAppearance;
  side: BodySide;
  selected: RegionId;
  /** Regions with at least one examination for this patient. */
  available: ReadonlySet<RegionId>;
  onSelect(region: RegionId): void;
}

export function BodyMap({ appearance, side, selected, available, onSelect }: Props) {
  const glow = useSharedValue(0.25);
  useEffect(() => {
    glow.set(withRepeat(withTiming(0.55, { duration: 900 }), -1, true));
    return () => cancelAnimation(glow);
  }, [glow]);
  const glowStyle = useAnimatedStyle(() => ({ opacity: glow.get() }));

  return (
    <View style={styles.map}>
      <Svg width={200 * SCALE} height={400 * SCALE} viewBox="0 0 200 400">
        {/* The outline of the whole figure first, then its colors without lines between the parts. */}
        <Figure appearance={appearance} outlined />
        <Figure appearance={appearance} />
        <Path d="M59 229q41 28 82 0M100 243v26M30 184l19 4M170 184l-19 4M64 366h28M108 366h28" {...detail} />
        <HeadTop appearance={appearance} side={side} />
        {side === 'front' ? (
          <G transform="translate(30 82) scale(0.7)"><ShirtFront appearance={appearance} /></G>
        ) : (
          <Path d="M100 92v116M80 112q-6 14 4 24M120 112q6 14-4 24" {...detail} />
        )}
      </Svg>
      {areas[side]
        .filter(({ region }) => available.has(region))
        .map(({ region, x, y, width, height }) => (
          <Pressable
            key={`${region}-${x}`}
            accessibilityRole="button"
            accessibilityLabel={he.simulation.region[region]}
            accessibilityState={{ selected: region === selected }}
            onPress={() => onSelect(region)}
            style={[styles.area, { left: x * SCALE, top: y * SCALE, width: width * SCALE, height: height * SCALE }]}
          >
            {region === selected && <Animated.View style={[StyleSheet.absoluteFill, styles.selected, glowStyle]} />}
          </Pressable>
        ))}
    </View>
  );
}

function Figure({ appearance: { skin, shirt, trousers }, outlined = false }: { appearance: PatientAppearance; outlined?: boolean }) {
  const edge = outlined ? INK_EDGE : 0;
  const color = (fill: string) => (outlined ? INK : fill);
  const line = (fill: string, width: number) =>
    ({ stroke: color(fill), strokeWidth: width + edge, strokeLinecap: 'round', strokeLinejoin: 'round', fill: 'none' }) as const;
  const shape = (fill: string) => ({ fill: color(fill), stroke: color(fill), strokeWidth: edge, strokeLinejoin: 'round' }) as const;
  return (
    <>
      <Path d="M36 170L28 206M164 170l8 36" {...line(skin, 20)} />
      <Path d="M62 96q-16 2-20 22L36 180M138 96q16 2 20 22l6 62" {...line(shirt, 23)} />
      <Path d="M82 232l-4 134M118 232l4 134" {...line(trousers, 32)} />
      <Path d="M62 388q0-22 16-22t16 22zM106 388q0-22 16-22t16 22z" {...shape('#5A4636')} />
      <Path d="M62 224h76l1 26q-39 10-78 0z" {...shape(trousers)} />
      <Rect x={89} y={52} width={22} height={34} {...shape(skin)} />
      <Path d="M60 98q2-14 24-16h32q22 2 24 16l-5 72 7 58q-20 14-42 14t-42-14l7-58z" {...shape(shirt)} />
    </>
  );
}

function HeadTop({ appearance: { skin, hair }, side }: { appearance: PatientAppearance; side: BodySide }) {
  return (
    <>
      <Ellipse cx={100} cy={34} rx={23} ry={27} fill={side === 'front' ? skin : hair} {...inked} strokeWidth={3.5} />
      {side === 'front' && (
        <>
          <Path d="M77 32C74 0 126 0 123 32q-6-12-23-12T77 32z" fill={hair} {...inked} strokeWidth={3.5} />
          <Circle cx={91} cy={35} r={2.8} fill={INK} />
          <Circle cx={109} cy={35} r={2.8} fill={INK} />
          <Path d="M92 48q8 5 16 0" {...detail} />
        </>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  // The drawing has fixed coordinates, so it must not be mirrored by the RTL layout.
  map: { width: 200 * SCALE, height: 400 * SCALE, direction: 'ltr', borderRadius: radius.md, backgroundColor: clinic.wall },
  area: { position: 'absolute', borderRadius: radius.md, overflow: 'hidden' },
  selected: { backgroundColor: clinic.highlight },
});
