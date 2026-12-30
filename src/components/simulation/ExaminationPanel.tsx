import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import {
  examinationCategories,
  examinationCategoryIds,
  examinationIds,
  examinations,
  type ExaminationId,
} from '@/engine/clinicalActions';
import { he } from '@/i18n/he';
import type { Session } from '@/state/SimulationProvider';
import { colors, minTouchSize, radius, spacing, typography } from '@/theme';

interface Props {
  results: Session['examinations'];
  onExamine(examination: ExaminationId): void;
}

export function ExaminationPanel({ results, onExamine }: Props) {
  return (
    <ScrollView contentContainerStyle={styles.content}>
      <Text style={typography.caption}>{he.simulation.examinationHint}</Text>
      {examinationCategoryIds.map((category) => (
        <View key={category} style={styles.category}>
          <Text accessibilityRole="header" style={typography.heading}>{examinationCategories[category]}</Text>
          {examinationIds
            .filter((id) => examinations[id].category === category)
            .map((id) => {
              const { label } = examinations[id];
              const finding = results[id];
              const examined = finding !== undefined;
              return (
                <Pressable
                  key={id}
                  accessibilityRole="button"
                  accessibilityLabel={examined ? `${label}: ${finding}` : label}
                  accessibilityState={{ disabled: examined }}
                  disabled={examined}
                  onPress={() => onExamine(id)}
                  style={({ pressed }) => [styles.row, examined && styles.examined, pressed && styles.pressed]}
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
                </Pressable>
              );
            })}
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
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
  pressed: { backgroundColor: colors.surfaceRaised },
  texts: { flex: 1 },
  examinedLabel: { color: colors.accent, fontWeight: '700' },
});
