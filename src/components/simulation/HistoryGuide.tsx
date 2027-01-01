import Ionicons from '@expo/vector-icons/Ionicons';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { PressableScale } from '@/components/motion/PressableScale';
import type { ExaminationId, VitalId } from '@/engine/clinicalActions';
import { coveredItems, historyGuide } from '@/engine/historyGuide';
import type { TopicId } from '@/engine/topics';
import { he } from '@/i18n/he';
import { colors, minTouchSize, radius, spacing, typography } from '@/theme';

const t = he.guide;
const total = historyGuide.reduce((sum, { items }) => sum + items.length, 0);

interface Props {
  topics: readonly TopicId[];
  /** Measurements and examinations that were done; they answer some of the items. */
  checked: readonly (VitalId | ExaminationId)[];
  /** Puts an example question in the input; the player still sends it. */
  onPick(question: string): void;
}

/** The order of taking a history, marked as the player goes. Learning mode only. */
export function HistoryGuide({ topics, checked, onPick }: Props) {
  const [open, setOpen] = useState(false);
  const covered = coveredItems(topics, checked);
  const progress = t.progress(covered.size, total);
  return (
    <View style={styles.guide}>
      <PressableScale
        accessibilityRole="button"
        accessibilityLabel={`${t.title}, ${progress}`}
        accessibilityState={{ expanded: open }}
        onPress={() => setOpen(!open)}
        style={styles.header}
      >
        <Ionicons name="list" size={20} color={colors.accent} />
        <Text style={[typography.body, styles.fill]}>{t.title}</Text>
        <Text style={typography.caption}>{progress}</Text>
        <Ionicons name={open ? 'chevron-down' : 'chevron-up'} size={20} color={colors.textMuted} />
      </PressableScale>
      {open && (
        <ScrollView style={styles.list} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <Text style={typography.caption}>{t.hint}</Text>
          {historyGuide.map(({ title, items }) => (
            <View key={title} style={styles.row}>
              <Text style={styles.title}>{title}</Text>
              <View style={styles.chips}>
                {items.map(({ id, label, example }) => {
                  const done = covered.has(id);
                  return (
                    <PressableScale
                      key={id}
                      accessibilityRole="button"
                      accessibilityLabel={done ? `${label}, ${t.asked}` : label}
                      onPress={() => {
                        onPick(example);
                        setOpen(false);
                      }}
                      style={[styles.chip, done && styles.done]}
                    >
                      {done && <Ionicons name="checkmark" size={16} color={colors.accent} />}
                      <Text style={typography.body}>{label}</Text>
                    </PressableScale>
                  );
                })}
              </View>
            </View>
          ))}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  guide: { borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface },
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, minHeight: minTouchSize, paddingHorizontal: spacing.md },
  list: { maxHeight: 260 },
  content: { gap: spacing.sm, paddingHorizontal: spacing.md, paddingBottom: spacing.md },
  row: { flexDirection: 'row', gap: spacing.sm },
  title: { ...typography.body, width: 64, lineHeight: 40, color: colors.accent },
  chips: { flex: 1, flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    minHeight: 40,
    paddingHorizontal: spacing.md,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surfaceRaised,
  },
  done: { borderColor: colors.accent },
});
