import Ionicons from '@expo/vector-icons/Ionicons';
import type { ComponentProps } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import type { AchievementId } from '@/engine/achievements';
import { he } from '@/i18n/he';
import { colors, radius, spacing, typography } from '@/theme';

const t = he.achievements;

const icons: Record<AchievementId, ComponentProps<typeof Ionicons>['name']> = {
  firstCase: 'footsteps',
  firstVictory: 'trophy',
  noHints: 'bulb',
  noMistakes: 'shield-checkmark',
  timedVictory: 'timer',
  perfectScore: 'star',
  fiveVictories: 'medal',
  allCases: 'people',
};

export function AchievementRow({ id, earned }: { id: AchievementId; earned: boolean }) {
  return (
    <View
      accessible
      accessibilityLabel={`${t.names[id]}: ${t.descriptions[id]}. ${earned ? t.earned : t.locked}`}
      style={[styles.row, !earned && styles.locked]}
    >
      <View style={[styles.icon, earned && styles.earnedIcon]}>
        <Ionicons name={earned ? icons[id] : 'lock-closed'} size={20} color={earned ? colors.onAccent : colors.textMuted} />
      </View>
      <View style={styles.texts}>
        <Text style={typography.body}>{t.names[id]}</Text>
        <Text style={typography.caption}>{t.descriptions[id]}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  locked: { opacity: 0.65 },
  icon: {
    width: 40,
    height: 40,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surfaceRaised,
  },
  earnedIcon: { backgroundColor: colors.accent },
  texts: { flex: 1 },
});
