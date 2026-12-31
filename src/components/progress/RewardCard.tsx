import { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, ZoomIn } from 'react-native-reanimated';

import { Burst } from '@/components/motion/Burst';
import { levelOf } from '@/engine/progress';
import { he } from '@/i18n/he';
import { usePlayer, type Reward } from '@/state/PlayerProvider';
import { colors, radius, spacing, typography } from '@/theme';
import { duration } from '@/theme/motion';

import { AchievementRow } from './AchievementRow';
import { LevelBar } from './LevelBar';

/** The score is counted first, and only then the level celebration starts. */
const DELAY = duration.reveal + 300;

export function RewardCard({ reward: { xpBefore, xpAfter, newAchievements } }: { reward: Reward }) {
  const gained = xpAfter - xpBefore;
  const { level } = levelOf(xpAfter);
  const leveledUp = level > levelOf(xpBefore).level;

  const { play, vibrate } = usePlayer();
  useEffect(() => {
    if (!leveledUp) return;
    const timer = setTimeout(() => {
      play('levelUp');
      vibrate('success');
    }, DELAY);
    return () => clearTimeout(timer);
    // Celebrate once; changing a setting later must not repeat it.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <View style={[styles.card, leveledUp && styles.leveledUp]}>
      {leveledUp && (
        <View>
          <Animated.Text entering={ZoomIn.delay(DELAY).springify().damping(12)} style={styles.levelUp}>
            {he.progress.levelUp(level)}
          </Animated.Text>
          <Burst delay={DELAY} />
        </View>
      )}
      <Text style={gained > 0 ? styles.gained : typography.caption}>
        {gained > 0 ? he.progress.gained(gained) : he.progress.noGain}
      </Text>
      <LevelBar xp={xpAfter} fromXp={xpBefore} delay={DELAY} />
      {newAchievements.length > 0 && (
        <Animated.View entering={FadeIn.delay(DELAY)} style={styles.achievements}>
          <Text style={typography.heading}>{he.achievements.new}</Text>
          {newAchievements.map((id) => (
            <AchievementRow key={id} id={id} earned />
          ))}
        </Animated.View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { gap: spacing.sm, padding: spacing.md, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface },
  achievements: { gap: spacing.sm, marginTop: spacing.sm },
  leveledUp: { borderWidth: 1, borderColor: colors.accent },
  levelUp: { ...typography.title, color: colors.accent, textAlign: 'center' },
  gained: { ...typography.heading, color: colors.accent, writingDirection: 'ltr' },
});
