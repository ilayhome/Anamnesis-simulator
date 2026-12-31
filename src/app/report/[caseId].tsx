import { router, useLocalSearchParams } from 'expo-router';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { CheckRow, toggled } from '@/components/CheckRow';
import { Header } from '@/components/Header';
import { MenuButton } from '@/components/MenuButton';
import { Screen } from '@/components/Screen';
import { getCase } from '@/data/caseRepository';
import { he } from '@/i18n/he';
import { reportFacts, reportSections } from '@/presentation/doctorReport';
import { useSimulation } from '@/state/SimulationProvider';
import { colors, radius, spacing, typography } from '@/theme';
import type { PublicCase } from '@/types/medicalCase';

const t = he.report;

export default function ReportScreen() {
  const { caseId } = useLocalSearchParams<{ caseId: string }>();
  const patient = getCase(caseId);
  if (patient) return <DoctorReport patient={patient} />;
  return (
    <Screen>
      <Header title={he.simulation.notFound} />
    </Screen>
  );
}

/** The player chooses what to tell the doctor, only from what was already discovered. */
function DoctorReport({ patient }: { patient: PublicCase }) {
  const { session, actions } = useSimulation(patient.id);
  const facts = reportFacts(patient, session);
  const chosen = facts.filter(({ id }) => session.report.includes(id));
  // Time can run out in timed mode while the report is open.
  const finished = session.debriefing !== undefined;

  return (
    <Screen>
      <Header title={t.title} subtitle={`${patient.patientName}, ${he.cases.age(patient.age)}`} />
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={typography.body}>{t.hint}</Text>
        <Text style={typography.caption}>{t.scoreNote}</Text>
        {reportSections.map((section) => {
          const own = facts.filter((fact) => fact.section === section);
          return (
            <View key={section} style={styles.section}>
              <Text accessibilityRole="header" style={typography.heading}>{t.sections[section]}</Text>
              {own.length === 0 && <Text style={typography.caption}>{t.empty[section]}</Text>}
              {own.map(({ id, text }) => (
                <CheckRow
                  key={id}
                  label={text}
                  checked={session.report.includes(id)}
                  onPress={() => !finished && actions.changeReport(patient.id, toggled(session.report, id))}
                />
              ))}
            </View>
          );
        })}
        <View style={styles.preview}>
          <Text accessibilityRole="header" style={typography.heading}>{t.preview}</Text>
          {chosen.length === 0 ? (
            <Text style={typography.caption}>{t.previewEmpty}</Text>
          ) : (
            chosen.map(({ id, text }) => <Text key={id} style={typography.body}>{text}</Text>)
          )}
        </View>
        <MenuButton primary icon="checkmark-done" label={t.done} onPress={() => router.back()} />
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { gap: spacing.lg, paddingVertical: spacing.md },
  section: { gap: spacing.sm },
  preview: { gap: spacing.sm, padding: spacing.md, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface },
});
