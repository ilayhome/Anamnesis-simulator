import Ionicons from '@expo/vector-icons/Ionicons';
import type { ComponentProps } from 'react';
import { StyleSheet, Text } from 'react-native';

import { PressableScale } from '@/components/motion/PressableScale';
import { he } from '@/i18n/he';
import { colors, radius, spacing, typography } from '@/theme';

interface Props {
  icon: ComponentProps<typeof Ionicons>['name'];
  label: string;
  /** Without a handler the button is disabled and shows `disabledNote`. */
  onPress?(): void;
  disabledNote?: string;
  primary?: boolean;
}

export function MenuButton({ icon, label, onPress, disabledNote = he.comingSoon, primary: isPrimary }: Props) {
  const primary = isPrimary && onPress !== undefined;
  const color = primary ? colors.onAccent : onPress ? colors.text : colors.textMuted;
  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityState={{ disabled: !onPress }}
      disabled={!onPress}
      onPress={onPress}
      style={[styles.button, primary && styles.primary]}
    >
      <Ionicons name={icon} size={26} color={color} />
      <Text style={[typography.heading, styles.label, { color }]}>{label}</Text>
      {!onPress && <Text style={typography.caption}>{disabledNote}</Text>}
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    minHeight: 64,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  primary: { backgroundColor: colors.accent, borderColor: colors.accent },
  label: { flex: 1 },
});
