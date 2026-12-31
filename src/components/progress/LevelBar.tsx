import { StyleSheet, Text, View } from 'react-native';

import { ProgressBar } from '@/components/motion/ProgressBar';
import { levelOf } from '@/engine/progress';
import { he } from '@/i18n/he';
import { spacing, typography } from '@/theme';

/** Level and progress to the next one. `fromXp` animates a gain within the same level. */
export function LevelBar({ xp, fromXp, delay }: { xp: number; fromXp?: number; delay?: number }) {
  const { level, current, needed } = levelOf(xp);
  const previous = fromXp === undefined ? undefined : levelOf(fromXp);
  return (
    <View accessible style={styles.bar}>
      <Text style={typography.heading}>{he.progress.level(level)}</Text>
      <ProgressBar
        progress={current / needed}
        from={previous?.level === level ? previous.current / needed : 0}
        delay={delay}
      />
      <Text style={typography.caption}>{he.progress.xp(current, needed)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({ bar: { gap: spacing.sm } });
