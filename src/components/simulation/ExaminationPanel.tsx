import Ionicons from '@expo/vector-icons/Ionicons';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { EquipmentOverlay } from '@/components/equipment/EquipmentOverlay';
import { useEquipmentRun } from '@/components/equipment/useEquipmentRun';
import { PressableScale } from '@/components/motion/PressableScale';
import {
  examinationCategories,
  examinationCategoryIds,
  examinationsFor,
  examinations,
  type ExaminationId,
} from '@/engine/clinicalActions';
import { he } from '@/i18n/he';
import type { Session } from '@/state/SimulationProvider';
import type { PublicCase } from '@/types/medicalCase';
import { colors, minTouchSize, radius, spacing, typography } from '@/theme';

interface Props {
  sex: PublicCase['sex'];
  results: Session['examinations'];
  onExamine(examination: ExaminationId): void;
}

export function ExaminationPanel({ sex, results, onExamine }: Props) {
  const { active, start, stop } = useEquipmentRun<ExaminationId>(() => 'stethoscope');
  const examine = (id: ExaminationId) => {
    onExamine(id);
    if (examinations[id].category === 'auscultation') start(id);
  };

  return (
    <View style={styles.panel}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={typography.caption}>{he.simulation.examinationHint}</Text>
        {examinationCategoryIds.map((category) => (
          <View key={category} style={styles.category}>
            <Text accessibilityRole="header" style={typography.heading}>{examinationCategories[category]}</Text>
            {examinationsFor(sex)
              .filter((id) => examinations[id].category === category)
              .map((id) => {
                const { label } = examinations[id];
                // A finding stays hidden until the stethoscope has finished.
                const finding = id === active ? undefined : results[id];
                const examined = finding !== undefined;
                return (
                  <PressableScale
                    key={id}
                    accessibilityRole="button"
                    accessibilityLabel={examined ? `${label}: ${finding}` : label}
                    accessibilityState={{ disabled: examined }}
                    disabled={examined}
                    onPress={() => examine(id)}
                    style={[styles.row, examined && styles.examined]}
                  >
                    <View style={styles.texts}>
                      <Text style={[typography.body, examined && styles.examinedLabel]}>{label}</Text>
                      {examined && <Text style={typography.body}>{finding}</Text>}
                    </View>
                    <Ionicons
                      name={examined ? 'checkmark-circle' : 'add-circle-outline'}
                      size={24}
                      color={colors.accent}
                    />
                  </PressableScale>
                );
              })}
          </View>
        ))}
      </ScrollView>
      {active && <EquipmentOverlay key={active} device="stethoscope" label={examinations[active].label} onSkip={stop} />}
    </View>
  );
}

const styles = StyleSheet.create({
  panel: { flex: 1 },
  content: { gap: spacing.lg, paddingVertical: spacing.md },
  category: { gap: spacing.sm },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    minHeight: minTouchSize,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  examined: { borderColor: colors.accent },
  texts: { flex: 1 },
  examinedLabel: { color: colors.accent, fontWeight: '700' },
});
