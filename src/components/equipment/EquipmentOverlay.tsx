import { useEffect } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import Animated, { Easing, FadeIn, FadeOut, useSharedValue, withTiming } from 'react-native-reanimated';

import { he } from '@/i18n/he';
import type { SoundId } from '@/services/feedback';
import { usePlayer } from '@/state/PlayerProvider';
import { colors, radius, spacing, typography } from '@/theme';
import { duration } from '@/theme/motion';

import { deviceDuration, devices, type DeviceId, type DeviceProps } from './devices';
import { READY } from './ScreenReading';

interface Props {
  device: DeviceId;
  label: string;
  readings?: DeviceProps['readings'];
  /** Played during the animation. Without it, the device beeps when its result is ready. */
  sound?: SoundId;
  note?: string;
  onSkip(): void;
}

/** Covers the panel while a device is working. A press anywhere skips it. */
export function EquipmentOverlay({ device, label, readings = {}, sound, note, onSkip }: Props) {
  const progress = useSharedValue(0);
  const Device = devices[device];

  useEffect(() => {
    progress.set(withTiming(1, { duration: deviceDuration(device), easing: Easing.linear }));
  }, [progress, device]);

  const { play, stop, vibrate } = usePlayer();
  useEffect(() => {
    if (sound) {
      play(sound);
      return () => stop(sound);
    }
    const timer = setTimeout(() => {
      play('beep');
      vibrate('tap');
    }, deviceDuration(device) * READY);
    return () => clearTimeout(timer);
  }, [device, sound, play, stop, vibrate]);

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
        <Device progress={progress} readings={readings} />
        <Text style={[typography.heading, styles.centered]}>{label}</Text>
        {note && <Text style={[typography.caption, styles.centered]}>{note}</Text>}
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
