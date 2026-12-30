import Ionicons from '@expo/vector-icons/Ionicons';
import { StyleSheet, Text, View } from 'react-native';

import { he } from '@/i18n/he';
import { colors, radius, spacing, typography } from '@/theme';
import type { ReviewStatus } from '@/types/medicalCase';

export function ReviewBadge({ status }: { status: ReviewStatus }) {
  const approved = status === 'approved';
  const color = approved ? colors.accent : colors.warning;
  return (
    <View style={[styles.badge, { borderColor: color }, !approved && styles.unapproved]}>
      <Ionicons name={approved ? 'shield-checkmark' : 'warning'} size={16} color={color} />
      <Text style={[typography.caption, { color }]}>{he.review[status]}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: spacing.xs,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radius.sm,
    borderWidth: 1,
  },
  unapproved: { backgroundColor: colors.warningSurface },
});
