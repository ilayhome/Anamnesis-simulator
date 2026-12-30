import Ionicons from '@expo/vector-icons/Ionicons';
import type { ComponentProps } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { vitalIds, vitals, type VitalId } from '@/engine/clinicalActions';
import { he } from '@/i18n/he';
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
  results: Session['vitals'];
  onMeasure(vital: VitalId): void;
}

export function VitalsPanel({ results, onMeasure }: Props) {
  return (
    <ScrollView contentContainerStyle={styles.content}>
      <Text style={typography.caption}>{he.simulation.vitalsHint}</Text>
      <View style={styles.grid}>
        {vitalIds.map((id) => {
          const { label, unit } = vitals[id];
          const value = results[id];
          const measured = value !== undefined;
          return (
            <Pressable
              key={id}
              accessibilityRole="button"
              accessibilityLabel={measured ? `${label}: ${value} ${unit}` : `${label}, ${he.simulation.measure}`}
              accessibilityState={{ disabled: measured }}
              disabled={measured}
              onPress={() => onMeasure(id)}
              style={({ pressed }) => [styles.card, measured && styles.measured, pressed && styles.pressed]}
            >
              <View style={styles.title}>
                <Ionicons name={icons[id]} size={20} color={colors.accent} />
                <Text style={typography.body}>{label}</Text>
              </View>
              {/* Numbers such as 120/80 must stay left-to-right inside the RTL layout. */}
              {measured ? <Text style={styles.value}>{value}</Text> : <Text style={styles.action}>{he.simulation.measure}</Text>}
              <Text style={typography.caption}>{unit}</Text>
            </Pressable>
          );
        })}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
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
  pressed: { backgroundColor: colors.surfaceRaised },
  title: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  value: { ...typography.title, lineHeight: 36, writingDirection: 'ltr' },
  action: { ...typography.heading, lineHeight: 36, color: colors.accent },
});
