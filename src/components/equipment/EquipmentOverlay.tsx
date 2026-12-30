import { useEffect } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import Animated, { Easing, FadeIn, FadeOut, useSharedValue, withTiming } from 'react-native-reanimated';
import Svg from 'react-native-svg';

import { he } from '@/i18n/he';
import { colors, radius, spacing, typography } from '@/theme';
import { duration } from '@/theme/motion';

import { devices, type DeviceId } from './devices';

interface Props {
  device: DeviceId;
  label: string;
  onSkip(): void;
}

/** Covers the panel while a device is working. A press anywhere skips it. */
export function EquipmentOverlay({ device, label, onSkip }: Props) {
  const progress = useSharedValue(0);
  const Device = devices[device];

  useEffect(() => {
    progress.set(withTiming(1, { duration: duration.equipment, easing: Easing.linear }));
  }, [progress]);

  return (
    <Animated.View
      entering={FadeIn.duration(duration.fast)}
      exiting={FadeOut.duration(duration.fast)}
      style={[StyleSheet.absoluteFill, styles.overlay]}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${label}. ${he.simulation.skipAnimation}`}
        accessibilityLiveRegion="polite"
        onPress={onSkip}
        style={styles.button}
      >
        <Svg width={200} height={200} viewBox="0 0 200 200">
          <Device progress={progress} />
        </Svg>
        <Text style={[typography.heading, styles.centered]}>{label}</Text>
        <Text style={[typography.caption, styles.centered]}>{he.simulation.skipAnimation}</Text>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  overlay: { borderRadius: radius.md, backgroundColor: `${colors.background}F2` },
  button: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.sm },
  centered: { textAlign: 'center' },
});
