import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';

import { vitals, type VitalId } from '@/engine/clinicalActions';
import { he } from '@/i18n/he';
import { colors, radius, spacing, typography } from '@/theme';
import { duration } from '@/theme/motion';

import { Waveform } from './Waveform';
import { waves } from './waves';

/** Used for the pressure trace until the heart rate is known, so it gives nothing away. */
const NEUTRAL_PULSE = 70;

interface Props {
  /** Only values the player has already measured. */
  results: Partial<Record<VitalId, string>>;
}

/** Repeats the measured values, so screen readers skip it and read the cards instead. */
export function VitalsMonitor({ results }: Props) {
  const heartRate = results['vital.heartRate'];
  const oxygen = results['vital.oxygenSaturation'];
  const pressure = results['vital.bloodPressure'];
  const pulse = heartRate ? Number(heartRate) : undefined;

  return (
    <View style={styles.screen} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Channel id="vital.heartRate" value={heartRate} color={colors.heartTrace}>
        <Waveform wave={waves.heart} color={colors.heartTrace} rate={pulse} speed={90} />
      </Channel>
      <Channel id="vital.oxygenSaturation" value={oxygen} color={colors.oxygenTrace}>
        <Waveform wave={waves.oxygen} color={colors.oxygenTrace} rate={oxygen ? pulse : undefined} speed={90} />
      </Channel>
      <Channel id="vital.bloodPressure" value={pressure} color={colors.pressureTrace}>
        <Waveform wave={waves.pressure} color={colors.pressureTrace} rate={pressure ? (pulse ?? NEUTRAL_PULSE) : undefined} speed={90} />
      </Channel>
      <Text style={styles.note}>{he.simulation.monitorNote}</Text>
    </View>
  );
}

interface ChannelProps {
  id: VitalId;
  value?: string;
  color: string;
  children: ReactNode;
}

function Channel({ id, value, color, children }: ChannelProps) {
  return (
    <View style={styles.channel}>
      <View style={styles.reading}>
        <Text style={styles.label}>{vitals[id].label}</Text>
        <Animated.Text key={value} entering={FadeIn.duration(duration.normal)} style={[styles.value, { color: value ? color : colors.textMuted }]}>
          {value ?? he.simulation.notMeasured}
        </Animated.Text>
      </View>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.monitorScreen,
  },
  channel: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  reading: { width: 88 },
  label: { ...typography.caption, fontSize: 12, lineHeight: 16 },
  value: { ...typography.title, fontSize: 24, lineHeight: 30, writingDirection: 'ltr' },
  note: { ...typography.caption, fontSize: 12, lineHeight: 16 },
});
