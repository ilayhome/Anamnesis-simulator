import { useEffect } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { cancelAnimation, useAnimatedStyle, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';
import Svg, { Circle, Ellipse, Path, Rect } from 'react-native-svg';

import { he } from '@/i18n/he';
import { colors, radius } from '@/theme';

import { areas, type BodySide, type RegionId } from './regions';

const SCALE = 0.86;

interface Props {
  side: BodySide;
  selected: RegionId;
  /** Regions with at least one examination for this patient. */
  available: ReadonlySet<RegionId>;
  onSelect(region: RegionId): void;
}

export function BodyMap({ side, selected, available, onSelect }: Props) {
  const glow = useSharedValue(0.25);
  useEffect(() => {
    glow.set(withRepeat(withTiming(0.55, { duration: 900 }), -1, true));
    return () => cancelAnimation(glow);
  }, [glow]);
  const glowStyle = useAnimatedStyle(() => ({ opacity: glow.get() }));

  return (
    <View style={styles.map}>
      <Svg width={200 * SCALE} height={400 * SCALE} viewBox="0 0 200 400">
        <Path d="M62 96q-16 2-20 22L28 206M138 96q16 2 20 22l14 88" stroke={colors.border} strokeWidth={22} strokeLinecap="round" fill="none" />
        <Path d="M82 232l-4 146M118 232l4 146" stroke={colors.border} strokeWidth={30} strokeLinecap="round" />
        <Rect x={89} y={52} width={22} height={34} fill={colors.border} />
        <Path d="M60 98q2-14 24-16h32q22 2 24 16l-5 72 5 66q-20 12-40 12t-40-12l5-66z" fill={colors.border} />
        <Ellipse cx={100} cy={32} rx={23} ry={28} fill={colors.border} />
        {side === 'front' ? (
          <>
            <Circle cx={91} cy={30} r={2.5} fill={colors.textMuted} />
            <Circle cx={109} cy={30} r={2.5} fill={colors.textMuted} />
            <Path d="M92 44q8 5 16 0M78 120q10 8 20 0M102 120q10 8 20 0M100 182v5" stroke={colors.textMuted} strokeWidth={2} strokeLinecap="round" fill="none" />
          </>
        ) : (
          <Path d="M100 90v116M82 110q-6 14 4 24M118 110q6 14-4 24" stroke={colors.textMuted} strokeWidth={2} strokeLinecap="round" fill="none" />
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

const styles = StyleSheet.create({
  // The drawing has fixed coordinates, so it must not be mirrored by the RTL layout.
  map: { width: 200 * SCALE, height: 400 * SCALE, direction: 'ltr' },
  area: { position: 'absolute', borderRadius: radius.md, overflow: 'hidden' },
  selected: { backgroundColor: colors.accent },
});
