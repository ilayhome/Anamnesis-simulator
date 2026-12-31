import Ionicons from '@expo/vector-icons/Ionicons';
import { useEffect, type ComponentProps } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { ActionOverlay } from '@/components/ActionOverlay';
import { deviceDuration, devices, isManual } from '@/components/equipment/devices';
import { READY } from '@/components/equipment/ScreenReading';
import { VitalsMonitor } from '@/components/monitor/VitalsMonitor';
import { PressableScale } from '@/components/motion/PressableScale';
import { useActionRun } from '@/components/useActionRun';
import { measuredBy, vitalIds, vitals, type VitalId } from '@/engine/clinicalActions';
import { he } from '@/i18n/he';
import type { PatientAppearance } from '@/presentation/patientAppearance';
import type { Session } from '@/state/SimulationProvider';
import { colors, radius, spacing, typography } from '@/theme';

const icons: Record<VitalId, ComponentProps<typeof Ionicons>['name']> = {
  'vital.heartRate': 'heart',
  'vital.bloodPressure': 'speedometer',
  'vital.oxygenSaturation': 'water',
  'vital.respiratoryRate': 'cloud',
  'vital.temperature': 'thermometer',
  'vital.bloodGlucose': 'eyedrop',
};

interface Props {
  appearance: PatientAppearance;
  results: Session['vitals'];
  measuredAt: Session['measuredAt'];
  onMeasure(vital: VitalId): void;
  /** The vital sign whose device is working now. */
  onActive(vital?: VitalId): void;
}

export function VitalsPanel({ appearance, results, measuredAt, onMeasure, onActive }: Props) {
  const { active, start, stop } = useActionRun<VitalId>(deviceDuration);
  useEffect(() => {
    onActive(active);
    return () => onActive(undefined);
  }, [active, onActive]);
  // Results stay hidden until their device has finished.
  const shown = { ...results };
  if (active) for (const id of measuredBy(active)) delete shown[id];
  const Device = active && devices[active];
  const measure = (id: VitalId) => {
    onMeasure(id);
    start(id);
  };

  return (
    <View style={styles.panel}>
      <ScrollView contentContainerStyle={styles.content}>
        <VitalsMonitor results={shown} />
        <Text style={typography.caption}>{he.simulation.vitalsHint}</Text>
        <View style={styles.grid}>
          {vitalIds.map((id) => {
            const { label, unit } = vitals[id];
            const value = shown[id];
            const measured = value !== undefined;
            return (
              <PressableScale
                key={id}
                accessibilityRole="button"
                accessibilityLabel={measured ? `${label}: ${value} ${unit}` : `${label}, ${he.simulation.measure}`}
                accessibilityHint={measured ? he.simulation.again : undefined}
                onPress={() => measure(id)}
                style={[styles.card, measured && styles.measured]}
              >
                <View style={styles.title}>
                  <Ionicons name={icons[id]} size={20} color={colors.accent} />
                  <Text style={typography.body}>{label}</Text>
                </View>
                {/* Numbers such as 120/80 must stay left-to-right inside the RTL layout. */}
                {measured ? <Text style={styles.value}>{value}</Text> : <Text style={styles.action}>{he.simulation.measure}</Text>}
                <Text style={typography.caption}>{unit}</Text>
                {measured && (
                  <Text style={styles.time}>{he.simulation.measuredAt(measuredAt[id] ?? 0)}</Text>
                )}
              </PressableScale>
            );
          })}
        </View>
      </ScrollView>
      {active && Device && (
        <ActionOverlay
          key={active}
          label={he.simulation.measuring(vitals[active].label)}
          time={deviceDuration(active)}
          beepAt={isManual(active) ? undefined : READY}
          render={(progress) => <Device progress={progress} readings={results} appearance={appearance} />}
          onSkip={stop}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  panel: { flex: 1 },
  content: { gap: spacing.md, paddingVertical: spacing.md },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  card: {
    flexBasis: '45%',
    flexGrow: 1,
    gap: spacing.xs,
    padding: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  measured: { borderColor: colors.accent },
  title: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  value: { ...typography.title, lineHeight: 36, writingDirection: 'ltr' },
  time: { ...typography.caption, fontSize: 12, color: colors.accent },
  action: { ...typography.heading, lineHeight: 36, color: colors.accent },
});
