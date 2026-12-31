import Ionicons from '@expo/vector-icons/Ionicons';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInUp } from 'react-native-reanimated';

import { IconButton } from '@/components/IconButton';
import { he } from '@/i18n/he';
import type { Notice } from '@/state/SimulationProvider';
import { colors, radius, spacing, typography } from '@/theme';
import { duration } from '@/theme/motion';

const t = he.simulation;

const looks = {
  worse: { icon: 'trending-down', color: colors.warning },
  better: { icon: 'trending-up', color: colors.accent },
  hint: { icon: 'bulb', color: colors.oxygenTrace },
  noHint: { icon: 'bulb', color: colors.oxygenTrace },
} as const;

export function NoticeBanner({ notice, onDismiss }: { notice: Notice; onDismiss(): void }) {
  const { icon, color } = looks[notice.kind];
  const text = notice.kind === 'noHint' ? t.noHint : notice.kind === 'hint' ? t.hintText(notice.text ?? '') : notice.text;
  return (
    <Animated.View key={text} entering={FadeInUp.duration(duration.normal)} style={[styles.banner, { borderColor: color }]}>
      <Ionicons name={icon} size={22} color={color} />
      <View accessible accessibilityLiveRegion="polite" style={styles.text}>
        <Text style={typography.body}>{text}</Text>
      </View>
      <IconButton icon="close" label={t.dismiss} onPress={onDismiss} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginTop: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    backgroundColor: colors.surfaceRaised,
  },
  text: { flex: 1, paddingVertical: spacing.sm },
});
