import { router, useIsFocused } from 'expo-router';
import { FlatList, StyleSheet, Text, View } from 'react-native';

import { Header } from '@/components/Header';
import { FadeInItem } from '@/components/motion/FadeInItem';
import { PressableScale } from '@/components/motion/PressableScale';
import { PatientAvatar } from '@/components/patient/PatientAvatar';
import { ReviewBadge } from '@/components/ReviewBadge';
import { Screen } from '@/components/Screen';
import { SegmentedControl } from '@/components/SegmentedControl';
import { listCases } from '@/data/caseRepository';
import { he } from '@/i18n/he';
import { appearanceOf } from '@/presentation/patientAppearance';
import { usePlayer } from '@/state/PlayerProvider';
import { useGameMode, useStartedCases } from '@/state/SimulationProvider';
import { colors, radius, spacing, typography } from '@/theme';

export default function CaseSelection() {
  const isFocused = useIsFocused();
  const { bestScores } = usePlayer().progress;
  const startedCases = useStartedCases();
  const { mode, setMode } = useGameMode();

  return (
    <Screen>
      <Header title={he.cases.title} />
      <FlatList
        data={listCases()}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        ListHeaderComponent={
          <View style={styles.mode}>
            <SegmentedControl
              label={he.cases.modeTitle}
              options={[
                { value: 'regular', label: he.cases.mode.regular },
                { value: 'timed', label: he.cases.mode.timed },
              ]}
              value={mode}
              onChange={setMode}
            />
            <Text style={typography.caption}>{he.cases.modeHint[mode]}</Text>
          </View>
        }
        renderItem={({ item, index }) => (
          <FadeInItem index={index}>
            <PressableScale
              accessibilityRole="button"
              accessibilityLabel={`${he.cases.open(item.patientName)}, ${he.review[item.reviewStatus]}`}
              onPress={() => router.push({ pathname: '/simulation/[caseId]', params: { caseId: item.id } })}
              style={styles.card}
            >
              <View style={styles.identity}>
                <PatientAvatar appearance={appearanceOf(item.id)} size={72} paused={!isFocused} />
                <View style={styles.details}>
                  <Text style={typography.heading}>{item.patientName}</Text>
                  <Text style={typography.caption}>
                    {he.cases.age(item.age)} · {he.difficulty[item.difficulty]}
                  </Text>
                </View>
              </View>
              {item.id in startedCases && <Text style={styles.started}>{he.cases.inProgress(startedCases[item.id])}</Text>}
              {item.id in bestScores && <Text style={styles.best}>{he.cases.best(bestScores[item.id])}</Text>}
              <Text style={typography.body}>״{item.openingComplaint}״</Text>
              <ReviewBadge status={item.reviewStatus} />
            </PressableScale>
          </FadeInItem>
        )}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: { gap: spacing.md, paddingVertical: spacing.md },
  mode: { gap: spacing.sm },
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
