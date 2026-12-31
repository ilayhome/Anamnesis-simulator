import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { Header } from '@/components/Header';
import { LevelBar } from '@/components/progress/LevelBar';
import { AchievementRow } from '@/components/progress/AchievementRow';
import { Screen } from '@/components/Screen';
import { listCases } from '@/data/caseRepository';
import { achievementIds } from '@/engine/achievements';
import { isParadeRecord } from '@/engine/parade';
import { totalXp } from '@/engine/progress';
import { he } from '@/i18n/he';
import { usePlayer } from '@/state/PlayerProvider';
import { colors, radius, spacing, typography } from '@/theme';

const t = he.progress;

export default function Statistics() {
  const { progress } = usePlayer();
  const { bestScores, finished, victories } = progress;
  const played = Object.values(bestScores);
  const average = played.length ? Math.round(totalXp(progress) / played.length) : 0;

  return (
    <Screen>
      <Header title={t.title} />
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.card}>
          <LevelBar xp={totalXp(progress)} />
        </View>
        <View style={styles.numbers}>
          <NumberCard label={t.finished} value={finished} />
          <NumberCard label={t.victories} value={victories} />
          <NumberCard label={t.average} value={average} />
        </View>
        <View style={styles.card}>
          <Text accessibilityRole="header" style={typography.heading}>{t.bestScores}</Text>
          {listCases().map(({ id, patientName }) => (
            <View key={id} accessible style={styles.row}>
              <Text style={[typography.body, styles.fill]}>{patientName}</Text>
              <Text style={id in bestScores ? styles.score : typography.caption}>{bestScores[id] ?? t.notPlayed}</Text>
            </View>
          ))}
          <View accessible style={styles.row}>
            <Text style={[typography.body, styles.fill]}>{t.paradeProblems}</Text>
            <Text style={styles.score}>{Object.keys(bestScores).filter(isParadeRecord).length}</Text>
          </View>
        </View>
        <View style={styles.card}>
          <Text accessibilityRole="header" style={typography.heading}>{he.achievements.title}</Text>
          {achievementIds.map((id) => (
            <AchievementRow key={id} id={id} earned={progress.achievements.includes(id)} />
          ))}
        </View>
      </ScrollView>
    </Screen>
  );
}

function NumberCard({ label, value }: { label: string; value: number }) {
  return (
    <View accessible style={[styles.card, styles.fill]}>
      <Text style={typography.title}>{value}</Text>
      <Text style={typography.caption}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { gap: spacing.md, paddingVertical: spacing.md },
  fill: { flex: 1 },
  card: { gap: spacing.sm, padding: spacing.md, borderRadius: radius.md, backgroundColor: colors.surface },
  numbers: { flexDirection: 'row', gap: spacing.sm },
  row: { flexDirection: 'row', alignItems: 'center', minHeight: 36 },
  score: { ...typography.heading, color: colors.accent },
});
