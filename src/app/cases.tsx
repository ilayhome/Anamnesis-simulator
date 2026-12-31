import { router, useIsFocused } from 'expo-router';
import { useState } from 'react';
import { SectionList, StyleSheet, Text, View } from 'react-native';

import { Header } from '@/components/Header';
import { ModePicker } from '@/components/ModePicker';
import { FadeInItem } from '@/components/motion/FadeInItem';
import { PressableScale } from '@/components/motion/PressableScale';
import { PatientAvatar } from '@/components/patient/PatientAvatar';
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
  const isFocused = useIsFocused();
  const [subject, setSubject] = useState<Subject>();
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
        // There are dozens of animated patients; only those near the screen are drawn.
        initialNumToRender={10}
        windowSize={5}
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
        renderItem={({ item, index }) => <CaseCard patient={item} index={index} paused={!isFocused} />}
      />
    </Screen>
  );
}

function CaseCard({ patient, index, paused }: { patient: PublicCase; index: number; paused: boolean }) {
  const { id, patientName, openingComplaint, reviewStatus } = patient;
  const { bestScores } = usePlayer().progress;
  const startedCases = useStartedCases();
  // The same problem in the sick parade shares its best score.
  const best = bestScores[recordKeyOf(id)] as number | undefined;
  return (
    <FadeInItem index={index}>
      <PressableScale
        accessibilityRole="button"
        accessibilityLabel={`${t.open(patientName)}, ${openingComplaint} ${he.review[reviewStatus]}`}
        onPress={() => router.push({ pathname: '/simulation/[caseId]', params: { caseId: id } })}
        style={styles.card}
      >
        <View style={styles.identity}>
          <PatientAvatar appearance={appearanceOf(id)} size={72} paused={paused} />
          <View style={styles.details}>
            <Text style={typography.heading}>{patientName}</Text>
            <Text style={typography.caption}>
              {t.age(patient.age)} · {he.difficulty[patient.difficulty]} · {t.subject[patient.subject]}
            </Text>
          </View>
        </View>
        {id in startedCases && <Text style={styles.started}>{t.inProgress(startedCases[id])}</Text>}
        {best !== undefined && <Text style={styles.best}>{t.best(best)}</Text>}
        <Text style={typography.body}>״{openingComplaint}״</Text>
        <ReviewBadge status={reviewStatus} />
      </PressableScale>
    </FadeInItem>
  );
}

const styles = StyleSheet.create({
  list: { gap: spacing.md, paddingVertical: spacing.md },
  header: { gap: spacing.sm },
  sectionHeader: { marginTop: spacing.md },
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
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
});
