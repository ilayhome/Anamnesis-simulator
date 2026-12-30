import Ionicons from '@expo/vector-icons/Ionicons';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { MenuButton } from '@/components/MenuButton';
import { examinationIds, vitalIds } from '@/engine/clinicalActions';
import type { CaseSolution } from '@/engine/virtualPatient';
import { he } from '@/i18n/he';
import type { Session } from '@/state/SimulationProvider';
import { colors, radius, spacing, typography } from '@/theme';

const t = he.simulation.completed;

interface Props {
  session: Session;
  solution: CaseSolution;
  onPlayAgain(): void;
  onBackToCases(): void;
}

export function CompletedPanel({ session, solution, onPlayAgain, onBackToCases }: Props) {
  const summary = [
    [t.questions, String(session.messages.filter(({ author }) => author === 'player').length)],
    [t.vitals, `${Object.keys(session.vitals).length} מתוך ${vitalIds.length}`],
    [t.examinations, `${Object.keys(session.examinations).length} מתוך ${examinationIds.length}`],
    [t.attempts, String(session.diagnosisAttempts.length)],
  ];

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <View style={styles.hero}>
        <Ionicons name="trophy" size={56} color={colors.accent} />
        <Text accessibilityRole="header" style={[typography.title, styles.centered]}>{t.title}</Text>
      </View>

      <View style={styles.card}>
        <Text style={typography.caption}>{t.diagnosis}</Text>
        <Text style={typography.heading}>{solution.diagnosis}</Text>
      </View>

      <View style={styles.card}>
        <Text style={typography.heading}>{t.summary}</Text>
        {summary.map(([label, value]) => (
          <View key={label} style={styles.row}>
            <Text style={[typography.body, styles.rowLabel]}>{label}</Text>
            <Text style={typography.body}>{value}</Text>
          </View>
        ))}
      </View>

      <View style={styles.card}>
        <Text style={typography.heading}>{t.learningPoints}</Text>
        {solution.learningPoints.map((point) => (
          <Text key={point} style={typography.body}>• {point}</Text>
        ))}
      </View>

      <MenuButton primary icon="people" label={t.backToCases} onPress={onBackToCases} />
      <MenuButton icon="refresh" label={t.playAgain} onPress={onPlayAgain} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { gap: spacing.md, paddingVertical: spacing.md },
  hero: { alignItems: 'center', gap: spacing.sm, paddingVertical: spacing.md },
  centered: { textAlign: 'center' },
  card: { gap: spacing.sm, padding: spacing.md, borderRadius: radius.md, backgroundColor: colors.surface },
  row: { flexDirection: 'row', gap: spacing.md },
  rowLabel: { flex: 1 },
});
