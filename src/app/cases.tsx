import { router } from 'expo-router';
import { memo, useState } from 'react';
import { SectionList, StyleSheet, Text, View } from 'react-native';

import { Header } from '@/components/Header';
import { ModePicker } from '@/components/ModePicker';
import { PressableScale } from '@/components/motion/PressableScale';
import { PatientPortrait } from '@/components/patient/PatientAvatar';
import { ReviewBadge } from '@/components/ReviewBadge';
import { Screen } from '@/components/Screen';
import { listCases, listPractice } from '@/data/caseRepository';
import { recordKeyOf } from '@/engine/parade';
import { he } from '@/i18n/he';
import { appearanceOf } from '@/presentation/patientAppearance';
import { usePlayer } from '@/state/PlayerProvider';
import { useStartedCases } from '@/state/SimulationProvider';
import { colors, minTouchSize, radius, spacing, typography } from '@/theme';
import { subjects, type PublicCase, type Subject } from '@/types/medicalCase';

const t = he.cases;
const sections = [
  { key: 'extended', title: t.extended, hint: t.extendedHint, all: listCases() },
  { key: 'short', title: t.short, hint: t.shortHint, all: listPractice() },
] as const;

export default function CaseSelection() {
  const [subject, setSubject] = useState<Subject>();
  const { bestScores } = usePlayer().progress;
  const startedCases = useStartedCases();
  const shown = sections
    .map(({ all, ...section }) => ({ ...section, data: all.filter((item) => !subject || item.subject === subject) }))
    .filter(({ data }) => data.length > 0);

  return (
    <Screen>
      <Header title={t.title} />
      <SectionList
        sections={shown}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        stickySectionHeadersEnabled={false}
        // Dozens of drawn patients: only those near the screen are kept, and few are added at a time.
        initialNumToRender={10}
        maxToRenderPerBatch={2}
        windowSize={7}
        ListHeaderComponent={
          <View style={styles.header}>
            <ModePicker />
            <Text style={typography.heading}>{t.subjectTitle}</Text>
            <View accessibilityRole="radiogroup" accessibilityLabel={t.subjectTitle} style={styles.chips}>
              {[undefined, ...subjects].map((value) => {
                const checked = value === subject;
                const label = value ? t.subject[value] : t.allSubjects;
                return (
                  <PressableScale
                    key={label}
                    accessibilityRole="radio"
                    accessibilityLabel={label}
                    accessibilityState={{ checked }}
                    onPress={() => setSubject(value)}
                    style={[styles.chip, checked && styles.checked]}
                  >
                    <Text style={[typography.body, checked && styles.checkedText]}>{label}</Text>
                  </PressableScale>
                );
              })}
            </View>
          </View>
        }
        renderSectionHeader={({ section }) => (
          <View style={styles.sectionHeader}>
            <Text accessibilityRole="header" style={typography.heading}>{section.title}</Text>
            <Text style={typography.caption}>{section.hint}</Text>
          </View>
        )}
        renderItem={({ item }) => (
          // The same problem in the sick parade shares its best score.
          <CaseCard patient={item} best={bestScores[recordKeyOf(item.id)]} startedMinutes={startedCases[item.id]} />
        )}
      />
    </Screen>
  );
}

interface CaseCardProps {
  patient: PublicCase;
  best?: number;
  /** Minutes that passed in a case that was started. */
  startedMinutes?: number;
}

/** Cards come and go while scrolling, so they are light: no entrance and no moving patient. */
const CaseCard = memo(function CaseCard({ patient, best, startedMinutes }: CaseCardProps) {
  const { id, patientName, openingComplaint, reviewStatus } = patient;
  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityLabel={`${t.open(patientName)}, ${openingComplaint} ${he.review[reviewStatus]}`}
      onPress={() => router.push({ pathname: '/simulation/[caseId]', params: { caseId: id } })}
      style={styles.card}
    >
      <View style={styles.identity}>
        <PatientPortrait appearance={appearanceOf(id)} size={72} />
        <View style={styles.details}>
          <Text style={typography.heading}>{patientName}</Text>
          <Text style={typography.caption}>
            {t.age(patient.age)} · {he.difficulty[patient.difficulty]} · {t.subject[patient.subject]}
          </Text>
        </View>
      </View>
      {startedMinutes !== undefined && <Text style={styles.started}>{t.inProgress(startedMinutes)}</Text>}
      {best !== undefined && <Text style={styles.best}>{t.best(best)}</Text>}
      <Text style={typography.body}>״{openingComplaint}״</Text>
      <ReviewBadge status={reviewStatus} />
    </PressableScale>
  );
});

const styles = StyleSheet.create({
  // Margins instead of a gap: a gap makes a virtualized list jump when cards are removed above.
  list: { paddingVertical: spacing.md },
  header: { gap: spacing.sm },
  sectionHeader: { marginTop: 2 * spacing.md },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  chip: {
    justifyContent: 'center',
    minHeight: minTouchSize,
    paddingHorizontal: spacing.md,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  checked: { backgroundColor: colors.accent, borderColor: colors.accent },
  checkedText: { color: colors.onAccent, fontWeight: '700' },
  best: { ...typography.body, color: colors.accent, fontWeight: '700' },
  started: { ...typography.body, color: colors.oxygenTrace, fontWeight: '700' },
  identity: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  details: { flex: 1 },
  card: {
    marginTop: spacing.md,
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
});
