import { useLocalSearchParams } from 'expo-router';
import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { Header } from '@/components/Header';
import { Screen } from '@/components/Screen';
import { getCase } from '@/data/caseRepository';
import { examinationIds, examinations, vitalIds, vitals } from '@/engine/clinicalActions';
import { treatments } from '@/engine/managementActions';
import { he } from '@/i18n/he';
import { useSimulation, type Session } from '@/state/SimulationProvider';
import { colors, radius, spacing, typography } from '@/theme';
import type { PublicCase } from '@/types/medicalCase';

const t = he.record;

export default function RecordScreen() {
  const { caseId } = useLocalSearchParams<{ caseId: string }>();
  const patient = getCase(caseId);
  if (patient) return <PatientRecord patient={patient} />;
  return (
    <Screen>
      <Header title={he.simulation.notFound} />
    </Screen>
  );
}

/** Everything the player has discovered so far, and nothing else. */
function PatientRecord({ patient }: { patient: PublicCase }) {
  const { session, hasProgress } = useSimulation(patient.id);
  const { status, vitalHistory, givenTreatments, diagnosisAttempts } = session;
  const examined = examinationIds.filter((id) => session.examinations[id] !== undefined);
  const answers = understoodAnswers(session);

  return (
    <Screen>
      <Header
        title={he.simulation.record}
        subtitle={`${patient.patientName}, ${he.cases.age(patient.age)} · ${he.simulation.minute(status.minutes)}`}
      />
      <ScrollView contentContainerStyle={styles.content}>
        <Section title={t.complaint} show>
          <Text style={typography.body}>״{patient.openingComplaint}״</Text>
        </Section>
        {!hasProgress && <Text style={typography.body}>{t.empty}</Text>}
        <Section title={t.events} show={status.events.length > 0}>
          {status.events.map(({ minute, condition, text }) => (
            <Text key={`${minute}-${text}`} style={[typography.body, condition === 'worse' && styles.worse]}>
              {t.at(minute, text)}
            </Text>
          ))}
        </Section>
        <Section title={t.vitals} show={vitalHistory.length > 0}>
          {vitalIds.map((id) => {
            const measurements = vitalHistory.filter(({ readings }) => readings[id] !== undefined);
            if (measurements.length === 0) return null;
            return (
              <View key={id} style={styles.item}>
                <Text style={styles.label}>{`${vitals[id].label} (${vitals[id].unit})`}</Text>
                <View style={styles.measurements}>
                  {measurements.map(({ minute, readings }, index) => (
                    <View key={index} accessible style={styles.measurement}>
                      <Text style={styles.value}>{readings[id]}</Text>
                      <Text style={typography.caption}>{he.simulation.minute(minute)}</Text>
                    </View>
                  ))}
                </View>
              </View>
            );
          })}
        </Section>
        <Section title={t.examinations} show={examined.length > 0}>
          {examined.map((id) => (
            <Entry key={id} label={examinations[id].label} text={session.examinations[id] ?? ''} />
          ))}
        </Section>
        <Section title={t.history} show={answers.length > 0}>
          {answers.map(({ id, question, answer }) => (
            <Entry key={id} label={question} text={answer} />
          ))}
        </Section>
        <Section title={t.diagnoses} show={diagnosisAttempts.length > 0}>
          {diagnosisAttempts.map(({ text, result }, index) => (
            <Entry key={index} label={text} text={he.simulation.diagnosisResult[result]} />
          ))}
        </Section>
        <Section title={t.treatments} show={givenTreatments.length > 0}>
          {givenTreatments.map((id) => (
            <Text key={id} style={typography.body}>{treatments[id]}</Text>
          ))}
        </Section>
      </ScrollView>
    </Screen>
  );
}

/** Pairs each question with its answer. A repeated answer appears once, under the latest question. */
function understoodAnswers({ messages }: Session) {
  const byAnswer = new Map<string, { id: number; question: string; answer: string }>();
  let question = '';
  for (const { id, author, text, topics } of messages) {
    if (author === 'player') question = text;
    else if (topics.length > 0) byAnswer.set(text, { id, question, answer: text });
  }
  return [...byAnswer.values()];
}

function Section({ title, show, children }: { title: string; show: boolean; children: ReactNode }) {
  if (!show) return null;
  return (
    <View style={styles.card}>
      <Text accessibilityRole="header" style={typography.heading}>{title}</Text>
      {children}
    </View>
  );
}

function Entry({ label, text }: { label: string; text: string }) {
  return (
    <View accessible style={styles.item}>
      <Text style={styles.label}>{label}</Text>
      <Text style={typography.body}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { gap: spacing.md, paddingVertical: spacing.md },
  card: { gap: spacing.md, padding: spacing.md, borderRadius: radius.md, backgroundColor: colors.surface },
  item: { gap: spacing.xs },
  label: { ...typography.caption, color: colors.accent },
  measurements: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.lg },
  measurement: { alignItems: 'center' },
  value: { ...typography.heading, writingDirection: 'ltr' },
  worse: { color: colors.warning },
});
