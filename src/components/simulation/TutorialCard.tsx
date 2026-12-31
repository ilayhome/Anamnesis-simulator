import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { IconButton } from '@/components/IconButton';
import { he } from '@/i18n/he';
import type { Session } from '@/state/SimulationProvider';
import { colors, minTouchSize, radius, spacing, typography } from '@/theme';

import type { Section } from './SectionTabs';

const t = he.tutorial;

interface Step {
  id: keyof typeof t.steps;
  section: Section;
  isDone(session: Session): boolean;
}

/** Explains the controls only; it never comments on the case itself. */
const steps: readonly Step[] = [
  { id: 'ask', section: 'conversation', isDone: ({ messages }) => messages.some(({ topics }) => topics.length > 0) },
  { id: 'measure', section: 'vitals', isDone: ({ vitals }) => Object.keys(vitals).length > 0 },
  { id: 'examine', section: 'examination', isDone: ({ examinations }) => Object.keys(examinations).length > 0 },
  { id: 'diagnose', section: 'diagnosis', isDone: ({ diagnosisAttempts }) => diagnosisAttempts.length > 0 },
  { id: 'treat', section: 'treatment', isDone: ({ givenTreatments }) => givenTreatments.length > 0 },
  { id: 'finish', section: 'treatment', isDone: ({ debriefing }) => debriefing !== undefined },
];

interface Props {
  session: Session;
  section: Section;
  onGoTo(section: Section): void;
  onClose(): void;
}

export function TutorialCard({ session, section, onGoTo, onClose }: Props) {
  const index = steps.findIndex((step) => !step.isDone(session));
  if (index < 0) return null;
  const step = steps[index];
  return (
    <View style={styles.card}>
      <Ionicons name="school" size={22} color={colors.breathingTrace} />
      <View style={styles.texts}>
        <View accessible accessibilityLiveRegion="polite">
          <Text style={typography.caption}>{t.step(index + 1, steps.length)}</Text>
          <Text style={typography.body}>{t.steps[step.id]}</Text>
        </View>
        {step.section !== section && (
          <Pressable accessibilityRole="button" onPress={() => onGoTo(step.section)} style={styles.link}>
            <Text style={styles.linkText}>{t.goTo(he.simulation[step.section])}</Text>
          </Pressable>
        )}
      </View>
      <IconButton icon="close" label={t.close} onPress={onClose} />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginTop: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.breathingTrace,
    backgroundColor: colors.surfaceRaised,
  },
  texts: { flex: 1 },
  link: { minHeight: minTouchSize, justifyContent: 'center' },
  linkText: { ...typography.body, color: colors.accent, fontWeight: '700' },
});
