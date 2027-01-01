import Ionicons from '@expo/vector-icons/Ionicons';
import { useState, type ComponentProps } from 'react';
import { ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';

import { PressableScale } from '@/components/motion/PressableScale';
import type { TopicId } from '@/engine/topics';
import { he } from '@/i18n/he';
import type { Message } from '@/state/SimulationProvider';
import { colors, radius, SHORT_SCREEN, spacing, typography } from '@/theme';

const t = he.known;
const items: { topic: TopicId; label: string; icon: ComponentProps<typeof Ionicons>['name'] }[] = [
  { topic: 'medicalHistory', label: t.history, icon: 'heart-outline' },
  { topic: 'medications', label: t.medications, icon: 'medkit-outline' },
  { topic: 'allergies', label: t.allergies, icon: 'flower-outline' },
  { topic: 'medicalProfile', label: t.medicalProfile, icon: 'shield-outline' },
];

/** Background the player has already asked about, in every case the same things. The profile has room only in the open list. */
export function KnownInfo({ messages }: { messages: readonly Message[] }) {
  const [open, setOpen] = useState(false);
  const shortScreen = useWindowDimensions().height < SHORT_SCREEN;
  const answers = items.map((item) => {
    const said = messages.findLast(({ author, topics, repeated }) => author === 'patient' && !repeated && topics.includes(item.topic));
    return { ...item, answer: said?.parts?.[item.topic] ?? said?.text };
  });
  return (
    <View style={styles.card}>
      <PressableScale
        accessibilityRole="button"
        accessibilityLabel={t.title}
        accessibilityState={{ expanded: open }}
        onPress={() => setOpen(!open)}
        style={styles.header}
      >
        <Ionicons name="folder-open-outline" size={20} color={colors.oxygenTrace} />
        <Text style={styles.title}>{t.title}</Text>
        <Ionicons name={open ? 'chevron-down' : 'chevron-up'} size={20} color={colors.text} />
      </PressableScale>
      {open ? (
        <ScrollView style={styles.list} contentContainerStyle={styles.answers}>
          {answers.map(({ topic, label, answer }) => (
            <Text key={topic} style={typography.body}>{`${label}: ${answer ?? t.unknown}`}</Text>
          ))}
        </ScrollView>
      ) : (
        !shortScreen && (
          <View style={styles.row}>
            {answers.slice(0, 3).map(({ topic, label, icon, answer }) => (
              <View key={topic} accessible style={[styles.cell, answer !== undefined && styles.answered]}>
                <Ionicons name={icon} size={14} color={answer ? colors.accent : colors.textMuted} />
                <Text numberOfLines={1} style={[styles.text, answer !== undefined && styles.asked]}>
                  {`${label}: ${answer ?? t.unknown}`}
                </Text>
              </View>
            ))}
          </View>
        )
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { overflow: 'hidden', marginBottom: spacing.sm, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    minHeight: 40,
    paddingHorizontal: spacing.md,
    backgroundColor: colors.surfaceRaised,
  },
  title: { ...typography.body, flex: 1, fontWeight: '700' },
  list: { maxHeight: 180 },
  answers: { gap: spacing.sm, padding: spacing.md },
  row: { flexDirection: 'row', gap: spacing.sm, paddingHorizontal: spacing.sm, paddingVertical: spacing.sm },
  // Long answers give way, so the short "unknown" ones stay readable.
  answered: { flexShrink: 1 },
  cell: { flexGrow: 1, flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  text: { ...typography.caption, flexShrink: 1, fontSize: 12.5 },
  asked: { color: colors.text },
});
